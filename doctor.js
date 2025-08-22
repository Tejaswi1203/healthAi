(function(){
    let api = null;
    function toast(msg, type){ try{ window.healthPredictor?.toast?.(msg, type); }catch{}}

    function startCall(){
        const domain = 'meet.jit.si';
        const roomName = 'HealthAI-' + Math.random().toString(36).slice(2,10);
        const parentNode = document.getElementById('jitsiContainer');
        if (!parentNode) return;
        if (api) { try { api.dispose(); } catch {} api = null; }
        api = new JitsiMeetExternalAPI(domain, {
            roomName,
            parentNode,
            width: '100%',
            height: parentNode.clientHeight || 600,
            interfaceConfigOverwrite: {
                DEFAULT_REMOTE_DISPLAY_NAME: 'Guest',
                SHOW_JITSI_WATERMARK: false
            },
            configOverwrite: {
                prejoinPageEnabled: true
            }
        });
        api.addEventListener('videoConferenceJoined', () => toast('Connected to call', 'success'));
        api.addEventListener('videoConferenceLeft', () => { toast('Call ended', 'info'); generateSummary(); });
    }

    function endCall(){ if (api) { try { api.executeCommand('hangup'); } catch {} } }

    function generateSummary(){
        const el = document.getElementById('callSummary');
        if (!el) return;
        const summary = `Call on ${new Date().toLocaleString()} — summary generated automatically.`;
        el.textContent = summary;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const start = document.getElementById('startCall');
        const end = document.getElementById('endCall');
        if (start) start.addEventListener('click', startCall);
        if (end) end.addEventListener('click', endCall);
    });

    window.doctorModule = { startCall, endCall };
})();
