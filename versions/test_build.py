"""Regressions for files shared across editions and interrupted publication."""

import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import version_build as builder


class EditionBuildTest(unittest.TestCase):
    def setUp(self):
        checkout = tempfile.TemporaryDirectory()
        self.addCleanup(checkout.cleanup)
        self.root = Path(checkout.name)
        self.public = self.root / "public"
        self.previous = self.root / "previous-public"
        self.statefile = self.root / "build-state.json"

    def render(self, segments, changed, old):
        scratch = Path(tempfile.mkdtemp(dir=self.root))
        static = scratch / "static"
        static.mkdir()
        (static / "logo").write_text("static")

        def hugo(config, edition, destination, clock):
            for name, value in {"logo": "static", **segments[edition]}.items():
                (destination / name).write_text(value)

        stage = scratch / "site"
        with patch.object(builder, "hugo", side_effect=hugo) as calls:
            hashes, owners = builder.assemble(None, None, stage, self.public, static, old, segments, changed)
        self.assertEqual([call.args[1] for call in calls.call_args_list], changed)
        state = {"format": builder.CACHE_FORMAT, "files": hashes, "owners": owners}
        builder.publish(stage, self.public, self.previous, self.statefile, state)
        return state

    def test_last_owner_removes_a_shared_asset(self):
        segments = {"current": {"search-current-old": "index", "player": "shared"},
                    "archive": {"search-archive": "index", "player": "shared"}}
        old = self.render(segments, list(segments), {})

        segments["current"] = {"search-current-new": "new"}
        old = self.render(segments, ["current"], old)
        self.assertEqual(set(old["files"]), {"logo", "search-current-new", "search-archive", "player"})
        self.assertEqual(old["owners"]["archive"], ["player", "search-archive"])
        self.assertEqual(builder.manifest(self.public), old["files"])

        segments["current"]["player"] = "incompatible"
        with self.assertRaisesRegex(builder.SharedOutputChanged, "player"):
            self.render(segments, ["current"], old)
        self.assertEqual(builder.previous(self.statefile, self.public), old)

        del segments["current"]["player"]
        del segments["archive"]["player"]
        state = self.render(segments, ["archive"], old)
        self.assertFalse((self.public / "player").exists())
        self.assertEqual(builder.manifest(self.public), state["files"])

    def test_recover_publication_and_validate_cache(self):
        old = self.render({"archive": {"page": "released"}}, ["archive"], {})
        self.public.rename(self.previous)
        self.public.mkdir()
        (self.public / "page").write_text("uncommitted")
        self.assertEqual(builder.recover(self.statefile, self.public, self.previous), old)
        self.assertEqual((self.public / "page").read_text(), "released")

        self.public.rename(self.previous)
        self.assertEqual(builder.recover(self.statefile, self.public, self.previous), old)
        (self.public / "page").write_text("damaged")
        self.assertFalse(builder.previous(self.statefile, self.public))
        (self.public / "page").write_text("released")
        envelope = json.loads(self.statefile.read_text())
        envelope["state"]["owners"].clear()
        self.statefile.write_text(json.dumps(envelope))
        self.assertFalse(builder.previous(self.statefile, self.public))

    def test_conflicting_segments_fall_back_to_hugo(self):
        self.addCleanup(os.chdir, Path.cwd())
        editions = {"current": [], "archive": []}
        keys = {"shared": "theme", "editions": {"current": "1", "archive": "1"}}
        output = {"current": "a", "archive": "b", None: "full Hugo output"}

        def graph(config, mounts, scratch, clock):
            static = scratch / "static"
            static.mkdir()
            return "same routes", static

        def hugo(config, edition, destination, clock):
            destination.mkdir(exist_ok=True)
            (destination / "shared").write_text(output[edition])

        def run():
            builder.build(self.root, self.root, lambda: ({}, editions, []))

        with (patch.object(builder, "inputs", return_value=keys),
              patch.object(builder, "page_graph", side_effect=graph),
              patch.object(builder, "hugo", side_effect=hugo) as calls):
            run()
            self.assertEqual([c.args[1] for c in calls.call_args_list], ["current", "archive", None])
            self.assertEqual((self.public / "shared").read_text(), "full Hugo output")
            calls.reset_mock()
            run()
            calls.assert_not_called()

            keys["editions"]["archive"] = "2"
            output["archive"] = output["current"]
            run()
            self.assertEqual([c.args[1] for c in calls.call_args_list], ["current", "archive"])
            state = builder.previous(self.statefile, self.public)
            self.assertEqual(state["owners"], {"current": ["shared"], "archive": ["shared"]})


if __name__ == "__main__":
    unittest.main()
