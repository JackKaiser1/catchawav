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

// const player = document.querySelector<HTMLAudioElement>("#player")!;
// console.log(player.src);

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
            await recordAudio(message.data);
            break;
        case stopRecordingCMD:
            stopRecording();
            break;
        // case "play":
        //     player.play();
        //     break;
        // case "pause": 
        //     player.pause();
        //     break;
    }

    return undefined;
});

let recorder: MediaRecorder;

async function recordAudio(streamId: string) {
    const audioConstraints: ChromeMediaTrackConstraints = {
        mandatory: {
            chromeMediaSource: 'tab',
            chromeMediaSourceId: streamId
        }
    };

    const stream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
        video: false,
    });

    const output = new AudioContext();
    const source = output.createMediaStreamSource(stream);
    source.connect(output.destination);

    recorder = new MediaRecorder(stream);

    recorder.addEventListener("dataavailable", async (event: BlobEvent) => {
        const wav = await convertWebmToWav(new AudioContext(), event.data);
        const downloadURL = URL.createObjectURL(wav);

        chrome.runtime.sendMessage({
            recipient: offscreenMessageRecipient,
            command: downloadCMD,
            data: downloadURL 
        });
    });

    recorder.start();
}

function stopRecording() {
    recorder.stop();
}