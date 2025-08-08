console.log('setting js');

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


document.addEventListener('DOMContentLoaded', function () {
    console.log('inside DOMContentLoaded');
    const token = localStorage.getItem("token");
    console.log('token = ' + token);

    if (!token) {
        showMessage("No token found.", 'failure');
        setTimeout(() => {
            window.location.href = "./login.html"
        }, 2500);
        return;
    }
    const signOutButton = document.getElementById('signOut');
    const popupOverlay = document.getElementById('popup-overlay');
    const popupClose = document.getElementById('popup-close');
    const popupCancel = document.getElementById('popup-cancel');
    const popupConfirm = document.getElementById('popup-confirm');

    if (signOutButton) {
        signOutButton.addEventListener('click', function () {
            popupOverlay.classList.add('active');
        });
    }

    if (popupClose) {
        popupClose.addEventListener('click', function () {
            popupOverlay.classList.remove('active');
        });
    }
    if (popupCancel) {
        popupCancel.addEventListener('click', function () {
            popupOverlay.classList.remove('active');
            showMessage("Sign out cancelled", 'failure');
        });
    }

    if (popupConfirm) {
        popupConfirm.addEventListener('click', function () {
            handleSignOut();
        });
    }

    popupOverlay.addEventListener('click', function (e) {
        if (e.target === popupOverlay) {
            popupOverlay.classList.remove('active');
        }
    });


    // Delete account functionality
    const deleteAccountButton = document.getElementById('deleteAccount');
    const deletePopupOverlay = document.getElementById('delete-popup-overlay');
    const deletePopupClose = document.getElementById('delete-popup-close');
    const deletePopupCancel = document.getElementById('delete-popup-cancel');
    const deletePopupConfirm = document.getElementById('delete-popup-confirm');

    if (deleteAccountButton) {
        deleteAccountButton.addEventListener('click', function () {
            deletePopupOverlay.classList.add('active');
        });
    }

    if (deletePopupClose) {
        deletePopupClose.addEventListener('click', function () {
            deletePopupOverlay.classList.remove('active');
        });
    }

    if (deletePopupCancel) {
        deletePopupCancel.addEventListener('click', function () {
            deletePopupOverlay.classList.remove('active');
            showMessage("Account deletion cancelled", 'failure');
        });
    }

    if (deletePopupConfirm) {
        deletePopupConfirm.addEventListener('click', function () {
            handleDeleteAccount();
        });
    }

    deletePopupOverlay.addEventListener('click', function (e) {
        if (e.target === deletePopupOverlay) {
            deletePopupOverlay.classList.remove('active');
        }
    });


});

function handleSignOut() {
    console.log('inside handleSignOut');

    const popupOverlay = document.getElementById('popup-overlay');

    popupOverlay.classList.remove('active');

    const token = localStorage.getItem("token");

    localStorage.removeItem('token');

    showMessage("Signing out...", 'success');

    // Redirect after a brief delay
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}

// Handle account deletion
async function handleDeleteAccount() {
    console.log('inside handleDeleteAccount');

    const deletePopupConfirm = document.getElementById('delete-popup-confirm');
    const deletePopupOverlay = document.getElementById('delete-popup-overlay');

    // Show loading state
    const originalButtonText = deletePopupConfirm.textContent;
    deletePopupConfirm.textContent = "Deleting...";
    deletePopupConfirm.disabled = true;

    try {
        const token = localStorage.getItem("token");
        if (!token) {
            showMessage("Authentication error. Please login again.", 'failure');
            return;
        }

        console.log('Initiating account deletion request...');
        const response = await axios.delete("http://localhost:5000/user/delete", {
            headers: {
                Authorization: `${token}`
            }
        });

        console.log('Account deletion response:', response.data);

        if (response.data.message === 'success') {
            deletePopupOverlay.classList.remove('active');
            showMessage("Your account has been successfully deleted", 'success');

            // Clear local storage
            localStorage.removeItem('token');

            // Redirect to login page after a brief delay
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            showMessage("Failed to delete account. Please try again.", 'failure');
            deletePopupConfirm.textContent = originalButtonText;
            deletePopupConfirm.disabled = false;
        }
    } catch (error) {
        console.error('Error deleting account:', error);
        console.error('Error details:', error.response?.data || error.message);
        showMessage("Something went wrong. Please try again later.", 'failure');
        deletePopupConfirm.textContent = originalButtonText;
        deletePopupConfirm.disabled = false;
        deletePopupOverlay.classList.remove('active');
    }
}












