(() => {
  function installPicker() {
    const editor = document.querySelector('.ProseMirror[contenteditable=true]');
    if (!editor || document.getElementById('local-upload')) return;
    const anchor = document.querySelector('button[aria-label="Add files and more"],button[aria-label*="添加文件"],button[aria-label*="新增檔案"]') ||
      [...document.querySelectorAll('button[aria-label]')].find(b => {
        const rect = b.getBoundingClientRect();
        const box = editor.getBoundingClientRect();
        return rect.top >= box.bottom - 4 && rect.top < box.bottom + 80 && Math.abs(rect.left - box.left) < 32;
      });
    if (!anchor) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'local-upload';
    button.title = '上传本机文件到服务器，插入文件路径';
    button.style.cssText = 'cursor:pointer;white-space:nowrap;font-size:12px;padding:4px 6px;border-radius:8px;background:rgba(128,128,128,.12);flex-shrink:0';
    button.textContent = '上传文件';
    button.onclick = () => {
      const picker = document.createElement('input');
      picker.type = 'file';
      picker.multiple = true;
      picker.onchange = async () => {
        const data = new FormData();
        for (const file of picker.files) data.append('files', file);
        button.disabled = true;
        button.textContent = '上传中…';
        try {
          const response = await fetch('/__backend/upload', {method:'POST', body:data});
          if (!response.ok) throw Error('HTTP ' + response.status);
          const {files} = await response.json();
          const paths = files.map(f => f.label + '：' + f.path).join('\n');
          if (!editor.isConnected) return window.prompt('请复制上传路径', paths);
          editor.focus();
          if (!document.execCommand('insertText', false, '\n' + paths + '\n')) window.prompt('请复制上传路径', paths);
        } catch (error) {
          window.alert('上传失败：' + error.message);
        } finally {
          button.disabled = false;
          button.textContent = '上传文件';
        }
      };
      picker.click();
    };
    anchor.after(button);
  }
  new MutationObserver(installPicker).observe(document.body,{childList:true,subtree:true});
  installPicker();
})();
