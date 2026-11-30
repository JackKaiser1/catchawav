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

const clip = new AudioBuffer({
    numberOfChannels: 1,
    length: 2,
    sampleRate: 48000,
});

clip.getChannelData(0).set([0.5, -1]); // left channel
// clip.getChannelData(1).set([-1, 1]);  // right channel

const arraybuf = encodePcm16Payload(clip)

// console.log(Array.from(new Uint8Array(arraybuf)));