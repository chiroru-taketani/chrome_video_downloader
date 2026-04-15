document.addEventListener('DOMContentLoaded', async () => {
  const statusEl = document.getElementById('status');
  const videoListEl = document.getElementById('video-list');
  const downloadBtn = document.getElementById('download-btn');
  let videoUrls = [];

  // 現在のタブを取得
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab) {
    statusEl.textContent = 'エラー: タブが取得できませんでした。';
    return;
  }

  // content.js を実行して動画URLを抽出
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content.js']
  }, (injectionResults) => {
    if (chrome.runtime.lastError || !injectionResults || !injectionResults[0]) {
      statusEl.textContent = '動画を取得できませんでした（権限がないページまたはエラー）。';
      return;
    }

    videoUrls = injectionResults[0].result;

    if (videoUrls && videoUrls.length > 0) {
      statusEl.textContent = `${videoUrls.length}件の動画が見つかりました。`;
      
      videoUrls.forEach((url, i) => {
        const li = document.createElement('li');
        let extension = '.mp4';
        try {
          const pathName = new URL(url).pathname.split('/').pop();
          if (pathName && pathName.includes('.')) {
            extension = '.' + pathName.split('.').pop();
          }
        } catch (e) {}
        const paddedIndex = String(i + 1).padStart(3, '0');
        const filename = `video_${paddedIndex}${extension}`;
        li.textContent = filename;
        videoListEl.appendChild(li);
      });

      downloadBtn.disabled = false;
    } else {
      statusEl.textContent = 'ページ内に動画が見つかりませんでした。';
    }
  });

  // ダウンロードボタンの処理
  downloadBtn.addEventListener('click', () => {
    if (videoUrls.length > 0) {
      statusEl.textContent = 'ダウンロードを開始します...';
      downloadBtn.disabled = true;
      
      chrome.runtime.sendMessage({
        action: 'download_videos',
        urls: videoUrls
      }, (response) => {
        if (chrome.runtime.lastError) {
          statusEl.textContent = 'ダウンロードリクエストに失敗しました。';
          downloadBtn.disabled = false;
          return;
        }
        if (response && response.success) {
          statusEl.textContent = 'ダウンロードリクエストを送信しました！';
        } else {
          statusEl.textContent = '処理中にエラーが発生しました。';
          downloadBtn.disabled = false;
        }
      });
    }
  });
});
