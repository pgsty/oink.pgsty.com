"""Publish the union of Hugo's edition segments, reusing verified previous output."""

from datetime import datetime
import fcntl
import glob
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

import yaml

CACHE_FORMAT = 1


def digest(value):
    return sha256(json.dumps(value, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def file_hash(path):
    return sha256(path.read_bytes()).hexdigest()


def files(root):
    return (p for p in root.rglob("*") if p.is_file())


def manifest(root):
    return {p.relative_to(root).as_posix(): file_hash(p) for p in files(root)}


def inputs(site, config, editions, shared_mounts, clock):
    """Hash working files as well as the pinned inputs. Git HEAD alone misses unstaged edits."""
    trees = {}

    def fingerprint(path):
        path = Path(path)
        if path not in trees:
            if path.is_dir():
                trees[path] = digest(manifest(path))
            elif path.is_file():
                trees[path] = file_hash(path)
            else:
                trees[path] = None
        return trees[path]

    def mount_inputs(mounts):
        result = []
        for mount in mounts:
            source = Path(mount["source"])
            selected = mount.get("files")
            if selected is not None and not any(glob.has_magic(pattern) for pattern in selected):
                value = [fingerprint(source / name) for name in selected]
            else:
                value = fingerprint(source)
            result.append((mount, value))
        return result

    theme = site.parent / "oink"
    shared_paths = [Path(__file__).resolve()]
    for repo in (site, theme):
        shared_paths.extend(repo / name for name in (
            "hugo.yaml", "hugo.yml", "hugo.toml", "hugo.json", "go.mod", "go.sum", "config",
            "i18n", "archetypes", "_vendor", "themes",
        ))
    shared_paths.extend(theme / name for name in ("layouts", "assets", "data", "static", "content", "theme.toml"))
    # Keep machine-specific paths out of cache keys so a CI cache can be restored.
    shared = digest({
        "config": {k: v for k, v in config.items() if k not in ("module", "cascade")},
        "mounts": mount_inputs(shared_mounts),
        "files": [fingerprint(p) for p in shared_paths],
        "tools": [subprocess.check_output(cmd, text=True).strip() for cmd in (["hugo", "version"], ["go", "version"])],
        "environment": {k: v for k, v in os.environ.items()
                        if (k.startswith(("HUGO_", "LC_")) and k != "HUGO_MODULE_REPLACEMENTS")
                        or k in ("TZ", "LANG", "SOURCE_DATE_EPOCH")},
        "year": clock.year,
    })
    default = config["defaultContentVersion"]
    # The current pages expose GitInfo (commit, date and subject) even if a
    # commit did not change their working bytes since the previous build.
    commit = subprocess.check_output(["git", "log", "-1", "--format=%H", "--", "content"], text=True).strip()
    overrides = {c["target"]["sites"]["matrix"]["versions"][0]: c for c in config["cascade"]}
    return {"shared": shared, "editions": {
        version: digest([mount_inputs(mounts), overrides.get(version), commit if version == default else None])
        for version, mounts in editions.items()
    }}


def hugo(config, segment, destination, clock):
    command = ["hugo", "--config", f"hugo.yml,{config}", "--environment", "production", "--minify",
               "--printPathWarnings", "--clock", clock.isoformat(), "--destination", str(destination)]
    if segment:
        command.extend(["--renderSegments", segment])
    subprocess.run(command, check=True)


def page_graph(config, editions, scratch, clock):
    """Let Hugo resolve aliases, translations, taxonomy pages, dates and permalinks."""
    probe = dict(config)
    fmt = "editiongraph"
    # A page with build.list=never can still be the target of a link from an
    # archive. Ask Hugo to look up source paths as well as its listed pages.
    paths = set()
    for mounts in editions.values():
        for mount in mounts:
            if mount["target"] != "content":
                continue
            root = Path(mount["source"])
            names = mount.get("files")
            if names is None:
                names = (p.relative_to(root) for p in root.rglob("*.md"))
            for name in names:
                path = Path(name)
                if path.suffix == ".md":
                    stem = path.stem.removesuffix(".zh").removesuffix(".en")
                    page = path.parent if stem in ("index", "_index") else path.with_name(stem)
                    paths.add("/" + "/".join(page.parts))
    probe["params"] = {**config["params"], "edition_graph_paths": sorted(paths)}
    outputs = yaml.safe_load(Path("hugo.yml").read_text())["outputs"]["home"]
    probe["outputs"] = {"home": [*outputs, fmt]}
    probe["outputFormats"] = {fmt: {"mediaType": "application/json", "baseName": "edition-graph",
                                    "isPlainText": True, "notAlternative": True}}
    probe["segments"] = {"graph": {"includes": [{"output": fmt, "kind": "home", "sites": {"matrix": {
        "versions": [config["defaultContentVersion"]], "languages": ["en"],
    }}}]}}
    profile = scratch / "graph.json"
    profile.write_text(json.dumps(probe))
    static = scratch / "global"
    hugo(profile, "graph", static, clock)
    record = static / "edition-graph.json"
    graph = json.loads(record.read_text())
    record.unlink()
    return digest(graph), static


def previous(statefile, public):
    """Only trust ownership metadata when both it and the published files verify."""
    try:
        envelope = json.loads(statefile.read_text())
        state = envelope["state"]
        if (state.get("format") == CACHE_FORMAT and digest(state) == envelope["checksum"]
                and public.is_dir() and manifest(public) == state["files"]):
            return state
    except (FileNotFoundError, AttributeError, KeyError, ValueError, TypeError):
        pass
    return {}


class SharedOutputChanged(Exception):
    pass


def assemble(config_path, clock, stage, public, static, old, versions, changed):
    """Record ownership from actual segment output, including shared root assets."""
    stage.mkdir()
    hashes = manifest(static)
    always = set(hashes)
    for name in always:
        dest = stage / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        (static / name).replace(dest)
    owners = {}
    for version in versions:
        if version in changed:
            print(f"Rendering {version}", flush=True)
            with tempfile.TemporaryDirectory(dir=stage.parent) as tmp:
                rendered = Path(tmp)
                hugo(config_path, version, rendered, clock)
                owned = []
                for source in files(rendered):
                    name = source.relative_to(rendered).as_posix()
                    value = file_hash(source)
                    if name in hashes and hashes[name] != value:
                        raise SharedOutputChanged(name)
                    if name not in hashes:
                        dest = stage / name
                        dest.parent.mkdir(parents=True, exist_ok=True)
                        source.replace(dest)
                        hashes[name] = value
                    if name not in always:
                        owned.append(name)
                owners[version] = sorted(owned)
        else:
            owned = old["owners"][version]
            for name in owned:
                value = old["files"][name]
                if name in hashes:
                    if hashes[name] != value:
                        raise SharedOutputChanged(name)
                else:
                    dest = stage / name
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    os.link(public / name, dest)
                    hashes[name] = value
            owners[version] = owned
    return hashes, owners


def publish(stage, public, backup, statefile, state):
    # Stage the metadata before touching either previously published file.
    next_state = stage.parent / "next-state.json"
    next_state.write_text(json.dumps({"state": state, "checksum": digest(state)}, separators=(",", ":")))
    if public.exists():
        public.rename(backup)
    try:
        stage.rename(public)
        next_state.replace(statefile)
    except BaseException:
        if public.exists():
            public.rename(stage)
        if backup.exists():
            backup.rename(public)
        raise
    if backup.exists():
        shutil.rmtree(backup)


def recover(statefile, public, backup):
    # A process may have stopped between the directory renames and the
    # manifest replacement. Restore the generation named by the last manifest.
    if backup.exists() and not public.exists():
        backup.rename(public)
    old = previous(statefile, public)
    if backup.exists():
        if not old:
            old = previous(statefile, backup)
            if old:
                shutil.rmtree(public)
                backup.rename(public)
                return old
        shutil.rmtree(backup)
    return old


def build(site, work, prepare):
    os.chdir(site)
    work.mkdir(parents=True, exist_ok=True)
    with (work / "build.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        public, backup = work / "public", work / "previous-public"
        statefile = work / "build-state.json"
        old = recover(statefile, public, backup)
        clock = datetime.now().astimezone()
        config, editions, shared = prepare()
        before = inputs(site, config, editions, shared, clock)
        with tempfile.TemporaryDirectory(prefix="publish-", dir=work) as tmp:
            scratch = Path(tmp)
            graph, static = page_graph(config, editions, scratch, clock)
            if not old:
                reason = "no verified previous build"
            elif before["shared"] != old["inputs"]["shared"]:
                reason = "shared build inputs changed"
            elif graph != old["graph"]:
                reason = "published routes or version links changed"
            elif not old["owners"] and before != old["inputs"]:
                reason = "rediscovering file owners after a single full Hugo build"
            else:
                reason = ""
            changed = [v for v in editions if reason or before["editions"][v] != old["inputs"]["editions"].get(v)]
            if not changed:
                print(f"Reusing all {len(editions)} editions in {public}", flush=True)
                return
            print("Building " + ", ".join(changed) + (f" ({reason})" if reason else ""), flush=True)
            stage = scratch / "site"
            try:
                hashes, owners = assemble(work / "hugo.json", clock, stage, public, static, old, editions, changed)
            except SharedOutputChanged as error:
                # Only the ordinary Hugo build can resolve conflicting writes
                # to the same destination. Reuse that build as a whole.
                print(f"Conflicting output at {error}; running a single full Hugo build", flush=True)
                shutil.rmtree(stage)
                hugo(work / "hugo.json", None, stage, clock)
                hashes, owners = manifest(stage), {}
            config, editions, shared = prepare()
            if inputs(site, config, editions, shared, clock) != before:
                raise RuntimeError("site inputs changed during rendering; rerun make versions-build")
            publish(stage, public, backup, statefile,
                    {"format": CACHE_FORMAT, "inputs": before, "graph": graph, "files": hashes, "owners": owners})
            print(f"Published {len(hashes)} files for {len(editions)} editions in {public}", flush=True)
