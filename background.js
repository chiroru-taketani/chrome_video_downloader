chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'download_videos') {
    const urls = request.urls;
    
    if (urls && urls.length > 0) {
      let mylistContent = "";

      urls.forEach((url, index) => {
        // 元のURLから拡張子を取得（拡張子がない場合は .mp4 とします）
        let extension = '.mp4';
        try {
          const urlObj = new URL(url);
          const pathName = urlObj.pathname.split('/').pop();
          if (pathName && pathName.includes('.')) {
            extension = '.' + pathName.split('.').pop();
          }
        } catch (e) {
          // エラー時はデフォルトを使用
        }

        // 連番（001, 002...）を生成してファイル名にする
        const paddedIndex = String(index + 1).padStart(3, '0');
        const filename = `video_${paddedIndex}${extension}`;

        // mylist.txt の内容を追記
        mylistContent += `file '${filename}'\n`;

        chrome.downloads.download({
          url: url,
          filename: filename,
          conflictAction: 'uniquify'
        });
      });

      // mylist.txt も一緒にダウンロードさせる (Manifest V3 Service Worker対応のためData URIを使用)
      const dataUrl = 'data:text/plain;charset=utf-8,' + encodeURIComponent(mylistContent);
      chrome.downloads.download({
        url: dataUrl,
        filename: 'mylist.txt',
        conflictAction: 'uniquify'
      });

      sendResponse({ success: true });
    } else {
      sendResponse({ success: false, error: 'URLがありません' });
    }
  }
  return true; // 非同期応答の維持
});
