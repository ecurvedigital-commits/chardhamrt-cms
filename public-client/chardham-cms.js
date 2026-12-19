/**
 * chardham-cms.js — Lightweight vanilla JS hydration client for chardhamrt.com
 * Fetches /api/public/home using x-api-key and hydrates [data-cms] elements
 * and [data-cms-list] <template> containers.
 *
 * If the API fails or is unreachable, existing static HTML remains untouched.
 */
(function (window, document) {
  'use strict';

  function getByPath(obj, path) {
    if (!obj || !path) return undefined;
    return path.split('.').reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : undefined;
    }, obj);
  }

  function resolveUrl(apiBase, url) {
    if (!url || typeof url !== 'string') return '';
    if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:')) return url;
    if (url.startsWith('/uploads/')) return apiBase.replace(/\/$/, '') + url;
    return url;
  }

  function hydrateScalars(data, apiBase, root) {
    var scope = root || document;

    scope.querySelectorAll('[data-cms]').forEach(function (el) {
      var val = getByPath(data, el.getAttribute('data-cms'));
      if (val !== undefined && val !== null) {
        el.textContent = String(val);
      }
    });

    scope.querySelectorAll('[data-cms-src]').forEach(function (el) {
      var val = getByPath(data, el.getAttribute('data-cms-src'));
      if (val) {
        el.setAttribute('src', resolveUrl(apiBase, String(val)));
      }
    });

    scope.querySelectorAll('[data-cms-href]').forEach(function (el) {
      var val = getByPath(data, el.getAttribute('data-cms-href'));
      if (val) {
        el.setAttribute('href', String(val));
      }
    });
  }

  function hydrateLists(data, apiBase) {
    document.querySelectorAll('[data-cms-list]').forEach(function (container) {
      var listPath = container.getAttribute('data-cms-list');
      var items = getByPath(data, listPath);
      var template = container.querySelector('template[data-cms-template]');

      if (!Array.isArray(items) || items.length === 0 || !template) {
        return; // Keep static fallback intact
      }

      var fragment = document.createDocumentFragment();
      items.forEach(function (item) {
        var clone = template.content.cloneNode(true);
        hydrateScalars(item, apiBase, clone);

        // Support nested arrays (e.g. answerParagraphs) joined or mapped
        clone.querySelectorAll('[data-cms-join]').forEach(function (el) {
          var arr = getByPath(item, el.getAttribute('data-cms-join'));
          if (Array.isArray(arr)) {
            el.innerHTML = arr
              .map(function (p) {
                var div = document.createElement('p');
                div.textContent = p;
                return div.outerHTML;
              })
              .join('');
          }
        });

        fragment.appendChild(clone);
      });

      // Remove existing static siblings (keep template) and insert hydrated items
      Array.from(container.children).forEach(function (child) {
        if (child !== template) container.removeChild(child);
      });
      container.appendChild(fragment);
    });
  }

  window.ChardhamCMS = {
    init: function (config) {
      var apiBase = (config && config.apiBase) || '';
      var apiKey = (config && config.apiKey) || '';
      var onLoaded = config && config.onLoaded;

      if (!apiBase) {
        console.warn('[ChardhamCMS] Missing apiBase. Using static fallback.');
        return Promise.resolve(null);
      }

      var headers = {};
      if (apiKey) headers['x-api-key'] = apiKey;

      return fetch(apiBase.replace(/\/$/, '') + '/api/public/home', { headers: headers })
        .then(function (res) {
          if (!res.ok) throw new Error('CMS HTTP ' + res.status);
          return res.json();
        })
        .then(function (json) {
          if (!json || !json.success || !json.data) {
            throw new Error('Invalid CMS response');
          }
          hydrateScalars(json.data, apiBase, document);
          hydrateLists(json.data, apiBase);
          if (typeof onLoaded === 'function') onLoaded(json.data);
          return json.data;
        })
        .catch(function (err) {
          console.warn('[ChardhamCMS] Falling back to static HTML:', err.message);
          return null;
        });
    },

    submitEnquiry: function (config, payload) {
      var apiBase = (config && config.apiBase) || '';
      var apiKey = (config && config.apiKey) || '';
      var headers = { 'Content-Type': 'application/json' };
      if (apiKey) headers['x-api-key'] = apiKey;

      return fetch(apiBase.replace(/\/$/, '') + '/api/public/enquiries', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
      }).then(function (res) {
        return res.json();
      });
    },
  };
})(window, document);
