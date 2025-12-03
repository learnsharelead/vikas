document.addEventListener('DOMContentLoaded', () => {
    // Hamburger Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            if (navLinks.style.display === 'flex') {
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '70px';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.background = 'white';
                navLinks.style.padding = '1rem';
                navLinks.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
            }
        });
    }

    // Fetch Blog Posts
    fetchLatestPosts();
});

async function fetchLatestPosts() {
    const blogContainer = document.getElementById('blog-container');
    const rssUrl = 'https://vikassinghk.wordpress.com/feed/';
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (data.status === 'ok') {
            renderPosts(data.items, blogContainer);
        } else {
            blogContainer.innerHTML = '<p class="error-msg">Failed to load articles. Please visit the blog directly.</p>';
        }
    } catch (error) {
        console.error('Error fetching blog posts:', error);
        blogContainer.innerHTML = '<p class="error-msg">Unable to load articles at this time.</p>';
    }
}

function renderPosts(posts, container) {
    // Limit to 3 latest posts
    const latestPosts = posts.slice(0, 3);

    container.innerHTML = latestPosts.map(post => {
        // Extract a category if available, otherwise default
        const category = post.categories.length > 0 ? post.categories[0] : 'Tech';

        // Format date
        const date = new Date(post.pubDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        // Use a default image if thumbnail is missing
        // Note: rss2json tries to extract a thumbnail, but it might be empty.
        // We'll use a placeholder or try to extract from content if needed.
        // Fallback images since source.unsplash.com is deprecated
        const fallbackImages = [
            'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', // Coding
            'https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', // Team
            'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', // Analytics
            'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'  // Workspace
        ];
        const randomImage = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
        const image = post.thumbnail || randomImage;

        // Clean up description (remove HTML tags for excerpt)
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = post.description;
        const plainText = tempDiv.textContent || tempDiv.innerText || '';
        const excerpt = plainText.substring(0, 120) + '...';

        // Determine tag color based on category (simple hash or random)
        const tagColors = ['tag-blue', 'tag-green', 'tag-orange', 'tag-purple'];
        const randomTagColor = tagColors[Math.floor(Math.random() * tagColors.length)];

        return `
            <article class="blog-card">
                <div class="card-image" style="background-image: url('${image}');"></div>
                <div class="card-content">
                    <div class="meta">
                        <span class="category ${randomTagColor}">${category}</span>
                        <span class="date">${date}</span>
                    </div>
                    <h3><a href="${post.link}" target="_blank">${post.title}</a></h3>
                    <p>${excerpt}</p>
                    <div class="author">
                        <div class="avatar">VS</div>
                        <span>${post.author}</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    // Re-initialize icons if any new ones were added (though we aren't using lucide in the cards currently)
    if (window.lucide) {
        lucide.createIcons();
    }
}
