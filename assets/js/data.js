// Loads the menu from data/menu.json. Swap this fetch for your own API
// (a CMS, a Google Sheet export, a Laravel endpoint) if the menu changes often.

export class FileProtocolError extends Error {
  constructor() {
    super('Browsers block loading data from file:// pages. Run "npm start" (or any static server) and open http://127.0.0.1:8080/ instead.');
    this.name = 'FileProtocolError';
  }
}

let request = null;

export function loadMenu() {
  if (location.protocol === 'file:') return Promise.reject(new FileProtocolError());
  if (!request) {
    request = fetch('data/menu.json').then((response) => {
      if (!response.ok) throw new Error(`Could not load data/menu.json (HTTP ${response.status}).`);
      return response.json();
    });
    request.catch(() => { request = null; });
  }
  return request;
}

// Shows a readable message in place of the menu when the data cannot be loaded.
export function showLoadError(error, container) {
  console.error(error);
  const box = document.createElement('p');
  box.className = 'load-error';
  box.setAttribute('role', 'alert');
  box.textContent = error instanceof FileProtocolError ? error.message : `Sorry, the menu could not be loaded. ${error.message}`;
  container.replaceChildren(box);
}
