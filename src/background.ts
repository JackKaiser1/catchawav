import { 
    type RecordMessage,
    startRecordingCMD, 
    stopRecordingCMD,
    greyBadge, 
} from "./constants.js";

chrome.runtime.onExtensionLoaded.addListener(() => {
    chrome.action.setBadgeText({
        text: " "
    })

    chrome.action.setBadgeBackgroundColor({
        color: greyBadge
    });

    chrome.storage.session.set({isRecording: false});
}); 

chrome.runtime.onMessage.addListener((message: RecordMessage) => {
    if (message.command === startRecordingCMD) {

        chrome.storage.session.set({isRecording: true});
        console.log("START");
    } 
    if (message.command === stopRecordingCMD) {

        chrome.storage.session.set({isRecording: false});
        console.log("STOP");
    } 

    return undefined;
});


