import { 
    redBadge, 
    greyBadge, 
    recordButtonText, 
    stopButtonText, 
    startRecordingCMD,
    stopRecordingCMD,
    popupMessageRecipient,
    playButtonText,
    pauseButtonText
} from "./constants.js";

const recordButton = document.querySelector<HTMLButtonElement>("#record")!;
const downloadButton = document.querySelector<HTMLButtonElement>("#download")!;
const playButton = document.querySelector<HTMLButtonElement>("#play")!;

// let player = document.querySelector<HTMLAudioElement>("#player");


// const player = new Audio();
// player.id = "#player";

// const {player} = await chrome.storage.session.get("player");

// if (!player) {
//     const player = new Audio();
//     player.id = "#player";
//     chrome.storage.session.set({player: player});
// }

type Results = {
    trueResult: string,
    falseResult: string
}

const recordButtonResult = {
    trueResult: stopButtonText,
    falseResult: recordButtonText
}

const playButtonResult = {
    trueResult: pauseButtonText,
    falseResult: playButtonText
}

async function changeBadgeColor() {
    const currentColor = await chrome.action.getBadgeBackgroundColor({});
    const isGrey = currentColor.every((current, i) => current === greyBadge[i]);

    let nextColor = isGrey ? redBadge : greyBadge;

    chrome.action.setBadgeBackgroundColor({
        color: nextColor
    });
}

function renderButton(button: HTMLButtonElement, state: boolean, results: Results) {
    button.textContent = state 
        ? results.trueResult 
        : results.falseResult;
}

chrome.storage.onChanged.addListener(async (changes, areaName) => {
    if (areaName === "session" && changes.isRecording) {
        const state = changes.isRecording.newValue;
        renderButton(recordButton, state, recordButtonResult);
    }

    if (areaName === "session" && changes.isPlaying) {
        const state = changes.isPlaying.newValue;
        renderButton(playButton, state, playButtonResult);
    }

    // if (areaName === "session" && changes.downloadURL && player) {
    //     const {url} = await chrome.storage.session.get("downloadURL");
    //     player.src = url;
    // }
});

async function initializePopup() {
    const { isRecording } = await chrome.storage.session.get("isRecording");
    const { isPlaying } = await chrome.storage.session.get("isPlaying");

    renderButton(recordButton, isRecording, recordButtonResult);
    renderButton(playButton, isPlaying, playButtonResult);
}

await initializePopup();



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
    
    changeBadgeColor();    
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
    // const {player} =  await chrome.storage.session.get("player");

    // if (!(player instanceof HTMLAudioElement)) {
    //     throw new Error("player is not an audio element");
    // }
    
    // player.src = downloadURL;

    // if (!player) return;

    if (playButton.textContent === "Play") {
        chrome.runtime.sendMessage({
            recipient: "offscreen",
            command: "play",
            data: downloadURL
        });

        await chrome.storage.session.set({isPlaying: true});
        // player.play()

    } else if (playButton.textContent === "Pause") {
        chrome.runtime.sendMessage({
            recipient: "offscreen",
            command: "pause"
        });

        await chrome.storage.session.set({isPlaying: false});

    }

});