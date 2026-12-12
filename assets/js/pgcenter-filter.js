(() => {
  for (const root of document.querySelectorAll('[data-pgcenter-directory]')) {
    const search = root.querySelector('[role="search"]');
    const input = search && search.querySelector('input');
    const clear = search && search.querySelector('button');
    const status = root.querySelector('[role="status"]');
    if (!search || !input || !clear || !status) continue;

    const normalize = (text) => text.normalize('NFKC').toLowerCase().trim();
    const groups = Array.from(root.querySelectorAll('[data-group]'), (group) => {
      const heading = group.querySelector('h3')?.textContent || '';
      const rows = Array.from(group.querySelectorAll('li'), (row) => ({
        row,
        text: normalize(heading + ' ' + row.textContent),
      }));
      return { group, rows };
    });

    const filter = () => {
      const words = normalize(input.value).split(/\s+/).filter(Boolean);
      let total = 0;
      for (const { group, rows } of groups) {
        let visible = 0;
        for (const { row, text } of rows) {
          row.hidden = !words.every((word) => text.includes(word));
          if (!row.hidden) visible++;
        }
        group.hidden = visible === 0;
        total += visible;
      }
      clear.hidden = !input.value;
      status.textContent =
        words.length === 0
          ? ''
          : total
            ? (status.dataset.results || '%d').replace('%d', String(total))
            : status.dataset.empty || '';
    };

    const reset = () => {
      input.value = '';
      filter();
    };

    clear.addEventListener('click', () => {
      reset();
      input.focus();
    });
    input.addEventListener('input', filter);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !event.isComposing && input.value) {
        event.preventDefault();
        event.stopPropagation();
        reset();
      }
    });

    search.hidden = false;
    filter();
  }
})();
