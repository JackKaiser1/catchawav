import {
    backgroundMessageRecipient,
    startRecordingCMD,
    stopRecordingCMD,
    offscreenMessageRecipient,
    downloadCMD
} from "./constants.js";
import {
    convertWebmToWav
} from "./audio-converter.js";

interface ChromeMediaTrackConstraints extends MediaTrackConstraints {
    mandatory: {
        chromeMediaSource: "tab";
        chromeMediaSourceId: string;
    };
}

chrome.runtime.onMessage.addListener(async (message) => {
    if (message.recipient !== backgroundMessageRecipient) return;

    switch (message.command) {
        case startRecordingCMD:
            console.log("recording started");
            await recordAudio(message.data);
            break;
        case stopRecordingCMD:
            console.log("recording ended");
            stopRecording();
            break;
    }

    // if (message.command === startRecordingCMD) {


    //     console.log("start -- offscreen");
    // }

    // if (message.command === stopRecordingCMD) {
    //     console.log("stop -- offscreen");
    // }

    return undefined;
});

let recorder: MediaRecorder;

async function recordAudio(streamId: string) {
    console.log("record");
    const audioConstraints: ChromeMediaTrackConstraints = {
        mandatory: {
            chromeMediaSource: 'tab',
            chromeMediaSourceId: streamId
        }
    }

    const stream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
        video: false,
    });

    const output = new AudioContext();
    const source = output.createMediaStreamSource(stream);
    source.connect(output.destination);

    recorder = new MediaRecorder(stream);

    recorder.addEventListener("dataavailable", async (event: BlobEvent) => {
        console.log("recording ended");
        // await browser.storage.local.set({audio: event.data });
        const wav = await convertWebmToWav(new AudioContext(), event.data);
        // console.log(await convertWebmToWav(new AudioContext(), event.data));
        const downloadURL = URL.createObjectURL(wav);
        // chrome.storage.session.set({downloadURL: downloadURL});
        chrome.runtime.sendMessage({
            recipient: offscreenMessageRecipient,
            command: downloadCMD,
            data: downloadURL 
        });
        // console.log(downloadURL);
    });

    recorder.start();
}

function stopRecording() {
    recorder.stop();
}