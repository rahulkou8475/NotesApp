// Cognito Configuration
const poolData = {
    UserPoolId: 'us-east-1_cUlHJnyim',
    ClientId: '6lbkn6elfjndiq4qnkbr4kibsb'
};

const userPool = new AmazonCognitoIdentity.CognitoUserPool(poolData);
let currentEmail = '';

// Show/Hide Forms
function showSignUp() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('signupForm').style.display = 'block';
}

function showSignIn() {
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
}

// Sign Up
function signUp() {
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    // Generate a unique username (not email format)
    const username = 'user_' + Date.now();

    const attributeList = [
        new AmazonCognitoIdentity.CognitoUserAttribute({
            Name: 'email',
            Value: email
        })
    ];

    userPool.signUp(username, password, attributeList, null, (err, result) => {
        if (err) {
            alert('Error: ' + err.message);
            return;
        }
        currentEmail = username;
        alert('Sign up successful! Please check your email for verification code.');
        document.getElementById('signupForm').style.display = 'none';
        document.getElementById('verifyForm').style.display = 'block';
    });
}

// Confirm Sign Up
function confirmSignUp() {
    const code = document.getElementById('verifyCode').value;

    if (!code) {
        alert('Please enter verification code');
        return;
    }

    const userData = {
        Username: currentEmail,
        Pool: userPool
    };

    const cognitoUser = new AmazonCognitoIdentity.CognitoUser(userData);

    cognitoUser.confirmRegistration(code, true, (err, result) => {
        if (err) {
            alert('Error: ' + err.message);
            return;
        }
        alert('Email verified! You can now sign in.');
        document.getElementById('verifyForm').style.display = 'none';
        document.getElementById('loginForm').style.display = 'block';
    });
}

// Sign In
function signIn() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    const authenticationData = {
        Username: email,
        Password: password
    };

    const authenticationDetails = new AmazonCognitoIdentity.AuthenticationDetails(authenticationData);

    const userData = {
        Username: email,
        Pool: userPool
    };

    const cognitoUser = new AmazonCognitoIdentity.CognitoUser(userData);

    cognitoUser.authenticateUser(authenticationDetails, {
        onSuccess: (result) => {
            const idToken = result.getIdToken().getJwtToken();
            const payload = result.getIdToken().payload;
            localStorage.setItem('idToken', idToken);
            localStorage.setItem('userEmail', payload.email || email);
            alert('Login successful!');
            window.location.href = 'index.html';
        },
        onFailure: (err) => {
            alert('Error: ' + err.message);
        }
    });
}

// Check if user is already logged in
function checkAuth() {
    const idToken = localStorage.getItem('idToken');
    if (!idToken) {
        window.location.href = 'auth.html';
    }
}

// Sign Out
function signOut() {
    const cognitoUser = userPool.getCurrentUser();
    if (cognitoUser) {
        cognitoUser.signOut();
    }
    localStorage.removeItem('idToken');
    localStorage.removeItem('userEmail');
    window.location.href = 'auth.html';
}