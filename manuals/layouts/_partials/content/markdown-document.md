{{- partial "manuals/theme-document.md" . -}}
{{- if and .Params.manual_snapshot (eq .Section "docs") .File -}}
  {{- printf "\n\n%s\n" (partial "manuals/source.md" .) -}}
{{- end -}}
