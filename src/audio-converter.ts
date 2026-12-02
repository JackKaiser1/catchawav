export function quantizeSample(amplitude: number): number {
    const posScalePCM = 32767;
    const negScalePCM = 32768;
    let scale = 0;

    if (amplitude >= 0 && amplitude > 1) {
        amplitude = 1;

    }
    if (amplitude >= 0) {
        scale = posScalePCM;

    }
    if (amplitude < 0 && amplitude < -1) {
        amplitude = -1;

    } 
    if (amplitude < 0) {
        scale = negScalePCM;

    }

    return Math.round(amplitude * scale);
}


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

        view.setInt16(i, sample, true);

        i += 2;
    }       

    return view.buffer;
}

// Mitigate magic numbers here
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


export async function convertWebmToWav(context: AudioContext, recording: Blob): Promise<Blob> {
    const bytes = await recording.arrayBuffer();
    const decodedAudio = await context.decodeAudioData(bytes);
    const wavBlob = assembleWav(decodedAudio);
    return wavBlob;
}