import { 
    redBadge, 
    greyBadge, 
    recordButtonText, 
    stopButtonText, 
    startRecordingCMD,
    stopRecordingCMD,
    popupMessageRecipient,
    playButtonText,
    pauseButtonText,
    type Results,
    playButtonResult,
    recordButtonResult
} from "./constants.js";

const recordButton = document.querySelector<HTMLButtonElement>("#record")!;
const downloadButton = document.querySelector<HTMLButtonElement>("#download")!;
const playButton = document.querySelector<HTMLButtonElement>("#play")!;

async function changeBadgeColor(isRecording: boolean) {
    let nextColor = isRecording ? redBadge : greyBadge;

    chrome.action.setBadgeBackgroundColor({
        color: nextColor
    });
};

function renderButton(button: HTMLButtonElement, state: boolean, results: Results) {
    button.textContent = state 
        ? results.trueResult 
        : results.falseResult;

    if (button === recordButton) {
        recordButton.classList.toggle("recording", state);
    } 
};

chrome.storage.onChanged.addListener(async (changes, areaName) => {
    if (areaName === "session" && changes.isRecording) {
        const state = changes.isRecording.newValue;
        renderButton(recordButton, state, recordButtonResult);
        changeBadgeColor(state);
    }

    if (areaName === "session" && changes.isPlaying) {
        const state = changes.isPlaying.newValue;
        renderButton(playButton, state, playButtonResult);
    }

    if (areaName === "session" && changes.downloadURL) {
        if (typeof changes.downloadURL.newValue === "string") {
            playButton.classList.toggle("inactive", false);
            downloadButton.classList.toggle("inactive", false);

            playButton.classList.toggle("play", true);
        } else {
            playButton.classList.toggle("inactive", true);
            downloadButton.classList.toggle("inactive", true);
        }
    }
});

async function initializePopup() {
    const { isRecording } = await chrome.storage.session.get("isRecording");
    const { isPlaying } = await chrome.storage.session.get("isPlaying");

    renderButton(recordButton, isRecording, recordButtonResult);
    renderButton(playButton, isPlaying, playButtonResult);

    const {downloadURL} = await chrome.storage.session.get("downloadURL");
    if (typeof downloadURL !== "string") {
        playButton.classList.toggle("inactive", true);
        downloadButton.classList.toggle("inactive", true);
    }
    
};


recordButton.addEventListener("click", async () => {
    if (recordButton.textContent === recordButtonText) {
        chrome.runtime.sendMessage({
            recipient: popupMessageRecipient,
            command: startRecordingCMD,
        });
    } else if (recordButton.textContent === stopButtonText) {
        chrome.runtime.sendMessage({
            recipient: popupMessageRecipient,
            command: stopRecordingCMD,
        });
        console.log("pop stop");
    }
    
    // changeBadgeColor();    
});

await initializePopup();

downloadButton.addEventListener("click", async () => {
    const {downloadURL} = await chrome.storage.session.get("downloadURL");

    console.log(downloadURL);
    if (typeof downloadURL !== "string") {
        return
    }

    await chrome.downloads.download({
        url: downloadURL,
        saveAs: true,
    });

});

playButton.addEventListener("click", async () => {
    const {downloadURL} = await chrome.storage.session.get("downloadURL");

    if (playButton.classList.contains("inactive")) {
        return;
    }

    if (playButton.textContent === "Play") {
        chrome.runtime.sendMessage({
            recipient: "offscreen",
            command: "play",
            data: downloadURL
        });

        await chrome.storage.session.set({isPlaying: true});
    } else if (playButton.textContent === "Pause") {
        chrome.runtime.sendMessage({
            recipient: "offscreen",
            command: "pause"
        });

        await chrome.storage.session.set({isPlaying: false});
    }
});