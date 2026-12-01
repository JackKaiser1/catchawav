async function readBytes(blob: Blob): Promise<ArrayBuffer> {
    return blob.arrayBuffer();
}

async function decodeRecording(
    context: AudioContext,
    recordingBytes: ArrayBuffer
): Promise<AudioBuffer> {
    return context.decodeAudioData(recordingBytes);
}

export async function decode(
    blob: Blob,
    context: AudioContext,
): Promise<AudioBuffer> {
    const recordingBytes = await readBytes(blob);
    const decodedRecording = await decodeRecording(context, recordingBytes);

    return decodedRecording;

    // console.log(`Decoded Duration: ${decodedRecording.duration}`);
    // console.log(`Decoded Number of Channels: ${decodedRecording.numberOfChannels}`);
    // console.log(`Do sample rates match?: ${context.sampleRate === decodedRecording.sampleRate}`);
    // console.log(`Does channel 1 length match buffer length?: ${
    //     decodedRecording.length === decodedRecording.getChannelData(0).length}`)

}

// const threeBytes = new Blob([new Uint8Array([0, 128, 255])]);

// decode(threeBytes, new AudioContext());

export function quantizeSample(sample: number): number {
    const posScalePCM = 32767;
    const negScalePCM = 32768;

    if (sample >= 0) {
        if (sample > 1) {
            sample = 1;
        }

        return Math.round(sample * posScalePCM);
    } else {
        if (sample < -1) {
            sample = -1;
        }

        return Math.round(sample * negScalePCM);
    } 
}

// const bytes = new Uint8Array([99, 99, 99, 99]);
// const view = new DataView(bytes.buffer);

function writePcm16(view: DataView, byteOffset: number, pcmSample: number): void {
    view.setInt16(byteOffset, pcmSample, true);
}
// writePcm16(view, 1, quantizeSample(0.5));

// console.log(view.buffer);

function interleaveChannels(channels: Float32Array[]): Float32Array {
    if (channels[0] === undefined && channels[1] === undefined) {
        throw new Error("No channels found");

    } else if (channels.length === 1 && channels[0] !== undefined) {
        return channels[0].slice();

    } else if (channels[0] !== undefined && channels[1] !== undefined) {
        const channelLength = channels[0].length;

        let result = new Float32Array(channelLength * 2);
    
        let left = 0;
        let right = 1;

        for (let i = 0; i < channels[0].length; i++) {
            const sampleLeft = channels[0][i];
            const sampleRight = channels[1][i];

            if (sampleLeft === undefined || sampleRight === undefined) {
                throw new Error("Samples are undefined");
            }

            result[left] = sampleLeft;
            result[right] = sampleRight;

            left += 2;
            right += 2;
        }

        return result;
    } else {
        
        throw new Error();
    }
}

const arr1 = new Float32Array([0.25]);
const arr2 = new Float32Array([-0.5]);

// console.log(interleaveChannels([arr1, arr2]));




export function encodePcm16Payload(audio: AudioBuffer): ArrayBuffer {
    let channelData = audio.numberOfChannels === 2 
        ? [audio.getChannelData(0), audio.getChannelData(1)] 
        : [audio.getChannelData(0)];

    const channelsPlaybackOrder = interleaveChannels(channelData);
    const payload = new ArrayBuffer(audio.length * audio.numberOfChannels * 2);
    const view = new DataView(payload);

    let i = 0;
    for (let sample of channelsPlaybackOrder) {
        sample = quantizeSample(sample);

        writePcm16(view, i, sample)

        i += 2;
    }       

    return view.buffer;
}

const stereoClip = new AudioBuffer({
    numberOfChannels: 2,
    length: 2,
    sampleRate: 48_000,
});
stereoClip.getChannelData(0).set([0.5, 0]); // Left
stereoClip.getChannelData(1).set([-1, 1]);  // Right

const monoClip = new AudioBuffer({
    numberOfChannels: 1,
    length: 2,
    sampleRate: 48_000,
});
monoClip.getChannelData(0).set([0.5, -1]);

// const arraybuf = encodePcm16Payload(clip)

// console.log(Array.from(new Uint8Array(arraybuf)));

function assembleWav(audio: AudioBuffer): Blob {
    const payload = encodePcm16Payload(audio);

    const header = new ArrayBuffer(44);
    const view = new DataView(header);

    const containerIdentifier = ["R", "I", "F", "F"]; 
    let offset = 0;
    for (const char of containerIdentifier) {
        view.setUint8(offset, char.charCodeAt(0));

        offset++;
    }

    view.setUint32(4, 36 + payload.byteLength, true);

    const format = ["W", "A", "V", "E"];
    offset = 8;
    for (const char of format) {
        view.setUint8(offset, char.charCodeAt(0));

        offset++;
    }

    const chunkIdentifier = ["f", "m", "t", " "];
    offset = 12;
    for (const char of chunkIdentifier) {
        view.setUint8(offset, char.charCodeAt(0));

        offset++;
    }

    const blockAlignment = audio.numberOfChannels * 2;

    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, audio.numberOfChannels, true);
    view.setUint32(24, audio.sampleRate, true);
    view.setUint32(28, audio.sampleRate * blockAlignment, true);
    view.setUint16(32, blockAlignment, true);
    view.setUint16(34, 16, true);

    const dataIdentifier = ["d", "a", "t", "a"];
    offset = 36;
    for (const char of dataIdentifier) {
        view.setUint8(offset, char.charCodeAt(0));

        offset++;
    }

    view.setUint32(40, payload.byteLength, true);

    return new Blob([view.buffer, payload], {"type": "audio/wav"});
}

const blob = assembleWav(monoClip);
const bytes = new Uint8Array(await readBytes(blob));
// console.log({
//     type: blob.type,
//     size: blob.size,
//     byteArray: Array.from(bytes)
// });

export async function convertWebmToWav(context: AudioContext, recording: Blob): Promise<Blob> {
    const bytes = await readBytes(recording);
    const decodedAudio = await decodeRecording(context, bytes);
    const wavBlob = assembleWav(decodedAudio);
    return wavBlob;
}