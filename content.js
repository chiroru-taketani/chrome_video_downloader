(function() {
  function getUrls() {
    const urls = new Set();
    
    // <video>タグからの抽出
    const videoElements = document.querySelectorAll('video');
    videoElements.forEach(video => {
      // videoタグ自身のsrc
      if (video.src && !video.src.startsWith('blob:')) {
        urls.add(video.src);
      }
      
      // 子要素の<source>リソース
      const sources = video.querySelectorAll('source');
      sources.forEach(source => {
        if (source.src && !source.src.startsWith('blob:')) {
          urls.add(source.src);
        }
      });
    });

    // YouTubeなどblob URLはそのままではダウンロードできない場合があるためblob:を除外していますが、
    // 必要に応じて調整してください。

    return Array.from(urls);
  }

  return getUrls();
})();
