const sanitizeBlogContent = (html) => {
  if (!html || typeof html !== 'string') return '<p>No content available.</p>';
  
  // HTML entities already decoded hoti hain JS strings mein
  // DOMParser ka use sirf table fix ke liye karo
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    doc.querySelectorAll('table').forEach(table => {
      table.setAttribute('border', '1');
      table.style.borderCollapse = 'collapse';
      table.style.width = '100%';
      table.querySelectorAll('td, th').forEach(cell => {
        if (!cell.style.border) {
          cell.style.border = '1px solid #d1d5db';
          cell.style.padding = '8px 12px';
        }
      });
    });

    return doc.body.innerHTML || html; // fallback to original if empty
  } catch (e) {
    console.error('sanitize error:', e);
    return html; // raw HTML return karo agar DOMParser fail ho
  }
};

const BlogContent = ({ content }) => {
  console.log('[BlogContent] received content:', content); // debug line
  
  if (!content) {
    return <p className="text-gray-400">Content not available.</p>;
  }
  
  const sanitized = sanitizeBlogContent(content);
  
  return (
    <div
      className="blog-content-wrapper"
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
};

export default BlogContent;