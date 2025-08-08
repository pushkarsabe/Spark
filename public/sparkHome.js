
let userDataForUpdating;
let postDataForUpdating;

function toggleMenu() {
    document.getElementById('nav-links').classList.toggle('active');
}

function showMessage(text, type = 'success') {
    const container = document.getElementById('message-container');

    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.innerText = text;

    container.appendChild(message);

    setTimeout(() => {
        container.removeChild(message);
    }, 3000);
}

document.addEventListener('DOMContentLoaded', async () => {
    console.log('inside DOMContentLoaded');
    const token = localStorage.getItem("token"); // or use cookies/session if needed
    console.log('token = ', token);

    if (!token) {
        showMessage("No token found.", 'failure');
        setTimeout(() => {
            window.location.href = "./login.html"
        }, 2500);
        return;
    }

    try {
        const response = await axios.get("http://localhost:5000/user/userData", {
            headers: {
                Authorization: `${token}`
            }
        });

        const userData = response.data.singleUserData;
        userDataForUpdating = userData;
        console.log('Fetched user data on load:', userData);
        console.log('fullName:', userData.fullName) || '';
        console.log('bio:', userData.bio) || '';

        //set the user profile with fetched data
        setUserProfile(userData);

        //fetch post data which is not posted by the current user to display on the feed
        const response1 = await axios.get("http://localhost:5000/post/getAllPostsForFeed", {
            headers: {
                Authorization: `${token}`
            }
        });
        posts = response1.data.postsWithLiked;
        postDataForUpdating = posts;
        console.log('Posts received:', posts);
        //render the post data inside the card
        renderPosts(posts);


    } catch (err) {
        console.error("Error fetching user and post data:", err);
        showMessage("Failed to fetch profile and post data.", 'failure');
    }
});//DOMContentLoaded


function renderPosts(posts) {
    const postContainer = document.querySelector('.postContainer');
    console.log('renderPosts = ', posts);

    if (posts) {
        // Clear existing posts
        postContainer.innerHTML = '';

        posts.forEach(post => {
            if (!post.userId.isDeleted) {
                // Create post card structure matching your desired layout
                const postCardHTML = `
                    <div class="postCard" id="${post._id}" data-liked="${post.liked ? 'true' : 'false'}">
                        <div class="postHeader">
                            <div class="postUserProfile">
                                <img 
                                  src="${post.userId.profileImage || 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'%23ccc\'><circle cx=\'12\' cy=\'8\' r=\'4\'/><path d=\'M4 20c0-4 4-6 8-6s8 2 8 6\' fill=\'none\' stroke=\'%23ccc\' stroke-width=\'2\'/></svg>'}" 
                                 alt="Profile" 
                                 class="postUserProfileImage">
                                <span class="postUserUsername" title="View Profile"> 
                                <i class="fas fa-user-circle profile-icon"></i>
                                ${post.userId.fullName || 'unknown'}
                                </span>
                            </div>
                        </div>
                        <img class="postImage" src="${post.image || 'fallback-image.jpg'}" alt="Post from ${post.userId.fullName || 'unknown'}" loading="auto">

                        <span class="heart ${post.liked ? 'active' : ''}">❤️</span>
                        
                        <div class="postFooter">
                            <div class="postActions">
                                <button class="actionButton heartButton ${post.liked ? 'liked' : ''}">❤️</button>
                                    <button class="actionButton messageButton">💬</button>
                                <span class="likeCount">${post.likes}</span>
                            </div>
                            <p class="caption"><strong>${post.userId.fullName}</strong> ${post.comment || ''}</p>
                        </div>
                    </div>
                `;

                // Add the post card to the container
                postContainer.insertAdjacentHTML('beforeend', postCardHTML);

                // Get the newly created card and attach event listeners
                const postCard = document.getElementById(post._id);
                const postImg = postCard.querySelector('.postImage');
                const heart = postCard.querySelector('.heart');
                const likeCounter = postCard.querySelector('.likeCount');
                const heartButton = postCard.querySelector('.heartButton');
                const messageButton = postCard.querySelector('.messageButton');

                messageButton.addEventListener('click', () => {
                    console.log('Post clicked:', post);
                    loadPostData(post);
                });

                const postUsername = postCard.querySelector('.postUserUsername');
                postUsername.addEventListener('click', () => {
                    console.log('Post clicked for view profile:', post);
                    localStorage.setItem("post", JSON.stringify(post));
                    window.location.href = './postProfileView.html';
                });

                // Attach double-click listener to image
                attachLikeListeners(postCard, postImg, heart, likeCounter);

                // Add click listener for heart button
                heartButton.addEventListener('click', () => likePost(postCard, heart, likeCounter));
            }
        });


    } else {
        showMessage('posts are empty', 'failure');
    }
}

function loadPostData(post) {
    console.log('loadPostData clicked posts - ', post);

    const usernameElement = document.getElementById('popupUsername');
    console.log('Username element found:', usernameElement);
    console.log('Username value to set:', post.userId?.fullName || 'Unknown User');

    document.getElementById('popupImage').src = post.image;

    if (usernameElement) {
        usernameElement.innerText = post.userId?.fullName || 'Unknown User';
    } else {
        console.error('popupUsername element not found in DOM');
    }

    document.getElementById('popupComment').innerText = post.comment;
    document.getElementById('popupLikeCount').innerText = post.likes || 0;

    loadComments(post._id);

    document.getElementById('postPopup').classList.remove('hidden');

}

// Function to load comments
function loadComments(postId) {
    console.log('loadComments clicked - ');
    localStorage.setItem('postId', postId);
    // This would normally fetch comments from your API
    // For now, let's add some sample comments
    const commentsSection = document.querySelector('.commentsSection');
    commentsSection.innerHTML = ''; // Clear existing comments

    // Sample comments - replace with actual API call
    console.log('postDataForUpdating:', postDataForUpdating);

    const selectedPost = postDataForUpdating.find(post => post._id === postId);
    console.log('selectedPost:', selectedPost);

    if (!selectedPost) {
        console.warn('Post not found for id:', postId);
        return;
    }

    const comments = selectedPost.commentsByUser || [];
    comments.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Add comments to the section
    comments.forEach(commentObj => {
        const commentDiv = document.createElement('div');
        commentDiv.className = 'commentItem';

        const userSpan = document.createElement('span');
        userSpan.className = 'commentUser';
        userSpan.textContent = commentObj.userId?.fullName || 'Unknown User';;

        const textSpan = document.createElement('span');
        textSpan.className = 'commentText';
        textSpan.textContent = commentObj.comment;

        commentDiv.appendChild(userSpan);
        commentDiv.appendChild(textSpan);
        commentsSection.appendChild(commentDiv);
    });
}
// Close popup when clicking outside
document.getElementById('postPopup').addEventListener('click', function () {
    document.getElementById('postPopup').classList.add('hidden');
});

// Handle new comment submission
document.getElementById('postCommentBtn').addEventListener('click', postNewComment);
document.getElementById('newCommentInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        postNewComment();
    }
});


async function postNewComment(card) { // Accept 'card' to get card.id
    console.log('postNewComment clicked', card);

    const commentInput = document.getElementById('newCommentInput');
    const commentText = commentInput.value.trim();
    console.log('commentText:', commentText);

    if (!commentText) {
        console.warn(' No comment text provided.');
        return;
    }
    const token = localStorage.getItem("token");
    const postId = localStorage.getItem("postId");
    console.log('token =', token);
    console.log('postId =', postId);

    if (!token || !postId) {
        showMessage("No token found or no postId", 'failure');
        return;
    }

    try {

        const res = await axios.post(
            `http://localhost:5000/post/${postId}/comments`,
            { comment: commentText },
            {
                headers: {
                    Authorization: `${token}`,
                },
            }
        );

        console.log('Comment posted successfully:', res.data);

        // Update UI (optional)
        const commentsSection = document.querySelector('.commentsSection');

        const commentDiv = document.createElement('div');
        commentDiv.className = 'commentItem';

        const userSpan = document.createElement('span');
        userSpan.className = 'commentUser';
        userSpan.textContent = userDataForUpdating.fullName || 'User'; // Typo: should be "userDataForUpdating"

        const textSpan = document.createElement('span');
        textSpan.className = 'commentText';
        textSpan.textContent = commentText;

        commentDiv.appendChild(userSpan);
        commentDiv.appendChild(textSpan);
        commentsSection.appendChild(commentDiv);

        // Scroll to the new comment
        commentsSection.scrollTop = commentsSection.scrollHeight;

        // Clear input
        commentInput.value = '';

        showMessage("Comment added successfully.", 'success');

    } catch (error) {
        console.error('Error posting comment:', error.response ? error.response.data : error.message);
        showMessage("Failed to post comment.", 'failure');
    }
}



function attachLikeListeners(card, img, heart, likeCounter) {
    let lastTouch = 0;

    // Desktop: plain double‑click
    img.addEventListener('dblclick', () => likePost(card, heart, likeCounter));

    // Mobile: detect two taps within 300 ms
    img.addEventListener('touchstart', e => {
        const now = Date.now();
        if (now - lastTouch < 300) {          // second tap
            e.preventDefault();                 // stop 300‑ms delay
            likePost(card, heart, likeCounter);
        }
        lastTouch = now;
    }, { passive: false });

}

async function likePost(card, heart, likeCounter) {
    const token = localStorage.getItem("token");
    console.log('token = ' + token);

    if (!token) {
        showMessage("No token found.", 'failure');
        return;
    }

    // Check current liked state
    const isCurrentlyLiked = card.dataset.liked === 'true';

    try {
        let res;

        // Update UI first (optimistic update)
        if (isCurrentlyLiked) {
            // Unlike the post
            card.dataset.liked = 'false';
            heart.classList.remove('active');
            likeCounter.textContent = Math.max(0, +likeCounter.textContent - 1);

            // Use DELETE endpoint for unlike
            res = await axios.delete(
                `http://localhost:5000/post/${card.id}/like`,
                {
                    headers: { Authorization: `${token}` }
                }
            );
        } else {
            // Like the post
            card.dataset.liked = 'true';
            heart.classList.add('active');
            animateHeart(heart);
            likeCounter.textContent = +likeCounter.textContent + 1;

            // Use POST endpoint for like
            res = await axios.post(
                `http://localhost:5000/post/${card.id}/like`,
                {},
                {
                    headers: { Authorization: `${token}` }
                }
            );
        }

        console.log('like response:', res.data);
        // Update with server's count to stay in sync
        likeCounter.textContent = res.data.likes;

    } catch (err) {

        console.error('Failed to update like:', err);

        if (err.response) {
            const status = err.response.status;
            const errorMessage = err.response.data.message;

            if (status === 400 && errorMessage === 'Already liked') {
                // If already liked, don't roll back UI
                showMessage("You've already liked this post", 'failure');
                return;
            } else if (status === 404 && errorMessage === 'Post not found') {
                // If not yet liked but trying to unlike
                showMessage("Post not found", 'failure');
                return;
            }
        }

        // For other errors, roll back UI
        card.dataset.liked = isCurrentlyLiked ? 'true' : 'false';

        if (isCurrentlyLiked) {
            heart.classList.add('active');
            likeCounter.textContent = +likeCounter.textContent + 1;
        } else {
            heart.classList.remove('active');
            likeCounter.textContent = Math.max(0, +likeCounter.textContent - 1);
        }
        showMessage("Failed to update like status", 'failure');
    }
}

function animateHeart(heart) {
    heart.classList.add('show');
    setTimeout(() => heart.classList.remove('show'), 400);
}



function setUserProfile(userData) {
    console.log('setUserProfile');

    const profilePicElement = document.querySelector(".profile img");
    if (profilePicElement) {
        if (userData.profileImage) {
            profilePicElement.src = userData.profileImage;
        }
        else {
            profilePicElement.src = "https://i.pravatar.cc/150?img=12";
        }
    }
    const profileUserNameElement = document.getElementById("userProfieUsername");
    if (profileUserNameElement) {
        profileUserNameElement.innerHTML = userData.fullName;
    }

}//setUserProfile



function loadCreatePostPopup() {
    document.getElementById("createPostModal").style.display = "block";
}

function closeCreatePostModal() {
    document.getElementById("createPostModal").style.display = "none";
}

document.getElementById('createPostForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    console.log("Submitting post...");

    const image = document.getElementById("postImage").files[0];
    const location = document.getElementById("postLocation").value.trim();
    const comment = document.getElementById("postComment").value.trim();
    console.log('image = ' + image);
    console.log('location = ' + location);
    console.log('comment = ' + comment);

    const token = localStorage.getItem("token"); // or use cookies/session if needed
    console.log('token = ' + token);

    if (!token) {
        showMessage("No token found.", 'failure');
        return;
    }
    if (!image) {
        showMessage("Please select an image.", 'failure');
        return;
    }
    const formData = new FormData();
    formData.append("image", image);
    formData.append("location", location);
    formData.append("comment", comment);

    console.log("FormData:");
    for (const pair of formData.entries()) {
        console.log(`   ${pair[0]}:`, pair[1]);
    }

    try {
        const response = await axios.post("http://localhost:5000/post/createPost", formData, {
            headers: {
                Authorization: `${token}`
            }
        });

        console.log("Post created:", response.data);

        // Optional: show success message or reload posts
        showMessage("Post created successfully!", 'success');

        // Reset form
        document.getElementById("createPostForm").reset();

        document.getElementById("postImage").value = "";
        document.getElementById("postLocation").value = "";
        document.getElementById("postComment").value = "";

        closeCreatePostModal();

    } catch (err) {
        console.error("Error creating post:", err);

        if (err.response) {
            console.log("Response data:", err.response.data);
            showMessage(`Server error: ${err.response.data.message || 'Unable to create post'}`, 'failure');
        } else {
            showMessage("Something went wrong. Please try again later.", 'failure');
        }
    }
});//Submitting post
















