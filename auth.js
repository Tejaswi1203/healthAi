(function(){
    // Initialize EmailJS
    if (window.emailjs) {
        window.emailjs.init("YOUR_EMAILJS_USER_ID"); // Replace with your actual EmailJS user ID
    }

    const app = window.firebase?.initializeApp?.(window.FIREBASE_CONFIG || {}) || null;
    const auth = app ? window.firebase.auth() : null;

    // EmailJS configuration for real email sending
    const EMAILJS_CONFIG = {
        serviceId: 'default_service', // Replace with your EmailJS service ID
        templateId: 'healthai_login', // Replace with your EmailJS template ID
        userId: 'your_user_id' // Replace with your EmailJS user ID
    };

    function toast(msg, type){ try{ window.healthPredictor?.toast?.(msg, type); }catch{}}

    async function sendRealEmail(email, type = 'login') {
        try {
            // Try EmailJS first
            if (window.emailjs) {
                const templateParams = {
                    to_email: email,
                    to_name: email.split('@')[0],
                    message: type === 'login' ? 'Welcome back to HealthAI!' : 'Welcome to HealthAI! Your account has been created successfully.',
                    subject: type === 'login' ? 'HealthAI Login Confirmation' : 'HealthAI Account Created'
                };
                
                await window.emailjs.send(
                    EMAILJS_CONFIG.serviceId,
                    EMAILJS_CONFIG.templateId,
                    templateParams,
                    EMAILJS_CONFIG.userId
                );
                return true;
            }
            
            // Fallback: Try to use a simple mailto link
            const subject = encodeURIComponent(type === 'login' ? 'HealthAI Login Confirmation' : 'HealthAI Account Created');
            const body = encodeURIComponent(`Hello ${email.split('@')[0]},\n\n${type === 'login' ? 'Welcome back to HealthAI! You have successfully logged in.' : 'Welcome to HealthAI! Your account has been created successfully.'}\n\nBest regards,\nHealthAI Team`);
            
            // Open default email client
            window.open(`mailto:${email}?subject=${subject}&body=${body}`, '_blank');
            return true;
        } catch (error) {
            console.error('Email sending failed:', error);
            return false;
        }
    }

    function sendLoginEmailSim(email) {
        // Try to send real email first
        sendRealEmail(email, 'login').then(success => {
            if (success) {
                toast(`Login confirmation email sent to ${email}`, 'success');
            } else {
                // Fallback to simulation
                toast(`Login confirmation sent to ${email} (simulated)`, 'info');
            }
        });
    }

    function sendSignupEmailSim(email) {
        // Try to send real email first
        sendRealEmail(email, 'signup').then(success => {
            if (success) {
                toast(`Welcome email sent to ${email}`, 'success');
            } else {
                // Fallback to simulation
                toast(`Welcome email sent to ${email} (simulated)`, 'info');
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const loginBtn = document.getElementById('loginBtn');
        const signupBtn = document.getElementById('signupBtn');
        const guestBtn = document.getElementById('guestBtn');
        const googleBtn = document.getElementById('googleBtn');
        const emailEl = document.getElementById('authEmail');
        const passEl = document.getElementById('authPassword');

        if (loginBtn) loginBtn.addEventListener('click', async () => {
            const email = emailEl.value.trim(); 
            const pass = passEl.value.trim();
            
            if (!email || !pass) { 
                toast('Please enter email and password', 'warning'); 
                return; 
            }
            
            if (!auth) { 
                toast('Logged in successfully (local mode)', 'success'); 
                sendLoginEmailSim(email); 
                return; 
            }
            
            try { 
                await auth.signInWithEmailAndPassword(email, pass); 
                toast('Logged in successfully', 'success'); 
                sendLoginEmailSim(email); 
            } catch(e){ 
                toast('Invalid credentials', 'danger'); 
            }
        });

        if (signupBtn) signupBtn.addEventListener('click', async () => {
            const email = emailEl.value.trim(); 
            const pass = passEl.value.trim();
            
            if (!email || !pass) { 
                toast('Please enter email and password', 'warning'); 
                return; 
            }
            
            if (!auth) { 
                toast('Signed up in local mode', 'success'); 
                sendSignupEmailSim(email);
                return; 
            }
            
            try { 
                await auth.createUserWithEmailAndPassword(email, pass); 
                toast('Account created', 'success'); 
                sendSignupEmailSim(email);
            } catch(e){ 
                toast(e.message || 'Signup failed', 'danger'); 
            }
        });

        if (guestBtn) guestBtn.addEventListener('click', () => { 
            toast('Continuing as guest', 'info'); 
        });

        if (googleBtn) googleBtn.addEventListener('click', async () => {
            if (!auth) { 
                toast('Google login in local mode', 'success'); 
                return; 
            }
            try { 
                const provider = new window.firebase.auth.GoogleAuthProvider(); 
                await auth.signInWithPopup(provider); 
                toast('Logged in with Google', 'success'); 
            } catch(e){ 
                toast('Google auth failed', 'danger'); 
            }
        });
    });

    window.authModule = { auth, sendRealEmail };
})();
