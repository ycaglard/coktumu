// Used by runtime SSR and the prerender build so both serve the same shell.
export function fillPage(template, { html, title, tags }, initialSnapshot) {
  const snapshot = initialSnapshot
    ? `<script type="application/json" id="initial-status">${JSON.stringify(initialSnapshot).replace(/</g, '\\u003c')}</script>`
    : ''

  return template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
    .replace('</head>', () => `    ${tags}\n  </head>`)
    .replace('<!--app-html-->', () => html)
    .replace('</body>', () => `  ${snapshot}\n  </body>`)
}
