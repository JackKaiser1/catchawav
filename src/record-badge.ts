import { redBadge, greyBadge } from "./constants.js";

async function changeBadgeColor() {
    const currentColor = await chrome.action.getBadgeBackgroundColor({});
    const isGrey = currentColor.every((current, i) => current === greyBadge[i]);

    let nextColor = isGrey ? redBadge : greyBadge;

    chrome.action.setBadgeBackgroundColor({
        color: nextColor
    });
}

const recordButton = document.querySelector<HTMLButtonElement>("#record");

if (recordButton) {
    recordButton.addEventListener("click", changeBadgeColor);
}