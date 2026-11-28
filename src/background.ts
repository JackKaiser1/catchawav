import { greyBadge } from "./constants.js";

chrome.runtime.onInstalled.addListener(() => {
    chrome.action.setBadgeText({
        text: " "
    })

    chrome.action.setBadgeBackgroundColor({
        color: greyBadge
    });
}); 

