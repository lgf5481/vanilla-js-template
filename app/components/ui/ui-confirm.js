/**
 * `confirmDialog()` —— 替换原生 `window.confirm` 的自研确认弹窗（返回 Promise）。
 */
import './ui-dialog.js';
import './ui-button.js';

/**
 * @param {{title?:string, message?:string, confirmText?:string, cancelText?:string, danger?:boolean}} opts
 * @returns {Promise<boolean>}
 */
export function confirmDialog({
  title = '',
  message = '',
  confirmText = 'OK',
  cancelText = 'Cancel',
  danger = false,
} = {}) {
  return new Promise((resolve) => {
    const dialog = document.createElement('ui-dialog');
    dialog.title = title;

    const body = document.createElement('div');
    body.textContent = message;
    dialog.appendChild(body);

    const footer = document.createDocumentFragment();
    const cancel = document.createElement('ui-button');
    cancel.setAttribute('variant', 'ghost');
    cancel.setAttribute('slot', 'footer');
    cancel.textContent = cancelText;
    const ok = document.createElement('ui-button');
    ok.setAttribute('variant', danger ? 'destructive' : 'primary');
    ok.setAttribute('slot', 'footer');
    ok.textContent = confirmText;
    footer.append(cancel, ok);
    dialog.appendChild(footer);

    cancel.addEventListener('click', () => {
      dialog.close();
      resolve(false);
    });
    ok.addEventListener('click', () => {
      dialog.close();
      resolve(true);
    });

    dialog.open();
  });
}
