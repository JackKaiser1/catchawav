import { 
    type RecordMessage,
    startRecordingCMD, 
    stopRecordingCMD,
    greyBadge, 
    popupMessageRecipient,
    backgroundMessageRecipient,
    downloadCMD
} from "./constants.js";

chrome.runtime.onExtensionLoaded.addListener(() => {
    chrome.action.setBadgeText({
        text: " "
    })

    chrome.action.setBadgeBackgroundColor({
        color: greyBadge
    });

    chrome.storage.session.set({isRecording: false});
    chrome.storage.session.set({isPlaying: false});
}); 

chrome.runtime.onMessage.addListener(async (message: RecordMessage) => {
    if (message.recipient !== "background") return;

    if (message.command === startRecordingCMD) {
        chrome.storage.session.set({isRecording: true});
        
        const [offscreenDocument] = await chrome.runtime.getContexts({
            contextTypes: ["OFFSCREEN_DOCUMENT"]
        });

        if (offscreenDocument) {
            chrome.offscreen.closeDocument();
        }

        await chrome.offscreen.createDocument({
            url: "offscreen.html",
            reasons: ["USER_MEDIA"],
            justification: "Execute recording logic in background"
        });

        const streamId = await chrome.tabCapture.getMediaStreamId();

        chrome.runtime.sendMessage({
            recipient: backgroundMessageRecipient,
            command: startRecordingCMD,
            data: streamId
        });
    } else if (message.command === stopRecordingCMD) {
        chrome.storage.session.set({isRecording: false});

        chrome.runtime.sendMessage({
            recipient: backgroundMessageRecipient,
            command: stopRecordingCMD,
        });
    } else if (message.command === downloadCMD) {
        await chrome.storage.session.set({downloadURL: message.data});
        console.log(await chrome.storage.session.get("downloadURL"));
    } 
    
    if (message.command === "play") {
        await chrome.storage.session.set({isPlaying: true});
    } else if (message.command === "pause") {
        await chrome.storage.session.set({isPlaying: false});
    }

    return undefined;
});


