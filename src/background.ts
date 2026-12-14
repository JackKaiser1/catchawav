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
}); 

chrome.runtime.onMessage.addListener(async (message: RecordMessage) => {
    if (message.recipient !== "background") return;

    

    if (message.command === startRecordingCMD) {
        chrome.offscreen.closeDocument();
        chrome.storage.session.set({isRecording: true});

        // const [offscreenDocument] = await chrome.runtime.getContexts({
        //     contextTypes: ["OFFSCREEN_DOCUMENT"]
        // });

        // if (!offscreenDocument) {
            await chrome.offscreen.createDocument({
                url: "offscreen.html",
                reasons: ["USER_MEDIA"],
                justification: "Execute recording logic in background"
            });
        // }

        const streamId = await chrome.tabCapture.getMediaStreamId();

        chrome.runtime.sendMessage({
            recipient: backgroundMessageRecipient,
            command: startRecordingCMD,
            data: streamId
        });

        console.log("START - background");
    } 
    if (message.command === stopRecordingCMD) {
        console.log("background - stop");
        chrome.storage.session.set({isRecording: false});

        chrome.runtime.sendMessage({
            recipient: backgroundMessageRecipient,
            command: stopRecordingCMD,
            // data: streamId
        });

        console.log("STOP - background");
    } 
    if (message.command === downloadCMD) {
        await chrome.storage.session.set({downloadURL: message.data});
        console.log(await chrome.storage.session.get("downloadURL"));

        // await chrome.downloads.download({
        //     url: message.data as string,
        //     saveAs: true,
        // });

        // chrome.offscreen.closeDocument();
    }

    return undefined;
});


