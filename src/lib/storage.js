// localStorage that never throws (private browsing, blocked cookies).

export const readSetting = (key) => {
    try {
        return window.localStorage.getItem(`panchaangam_${key}`);
    } catch {
        return null;
    }
};

export const writeSetting = (key, value) => {
    try {
        window.localStorage.setItem(`panchaangam_${key}`, value);
    } catch {
        // The preference simply lasts for this visit only.
    }
};
