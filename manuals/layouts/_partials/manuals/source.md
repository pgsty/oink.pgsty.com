{{- $label := cond (eq .Language.Lang "zh") "同期原稿" "Source manuscript" -}}
{{- printf "OINK %s · [%s](https://github.com/pgsty/oink.pgsty.com/blob/%s/content/%s)" .Site.Version.Name $label .Params.manuscript .File.Path -}}
