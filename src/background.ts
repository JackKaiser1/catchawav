import { greyBadge } from "./constants.js";

chrome.runtime.onExtensionLoaded.addListener(() => {
    chrome.action.setBadgeText({
        text: " "
    })

    chrome.action.setBadgeBackgroundColor({
        color: greyBadge
    });
}); 



