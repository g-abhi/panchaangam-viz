// Simulation speed is measured in simulated days per real second; negative runs backwards.

export const REAL_TIME_SPEED = 1 / 86400;
export const MAX_SPEED = 365;

export const SPEED_UNITS = [
    { id: 'yr', days: 365, label: 'year' },
    { id: 'mo', days: 30, label: 'month' },
    { id: 'day', days: 1, label: 'day' },
    { id: 'hr', days: 1 / 24, label: 'hour' },
    { id: 'min', days: 1 / 1440, label: 'min' },
    { id: 'sec', days: 1 / 86400, label: 'sec' },
];

export const isRealTime = (speed) => Math.abs(speed - REAL_TIME_SPEED) <= REAL_TIME_SPEED * 0.15;

export const clampSpeed = (speed) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));

const LOG_MIN = Math.log(REAL_TIME_SPEED);
const LOG_RANGE = Math.log(MAX_SPEED) - LOG_MIN;

/** Slider position (-100…100, logarithmic) to speed. The centre is real time. */
export const sliderToSpeed = (value) => {
    if (Math.abs(value) < 0.05) return REAL_TIME_SPEED;
    const magnitude = Math.min(100, Math.abs(value)) / 100;
    return Math.sign(value) * Math.exp(LOG_MIN + LOG_RANGE * magnitude);
};

export const speedToSlider = (speed) => {
    const magnitude = Math.abs(speed);
    if (magnitude <= REAL_TIME_SPEED) return speed < 0 ? -0.1 : 0;
    const sign = speed < 0 ? -1 : 1;
    return sign * Math.min(100, ((Math.log(magnitude) - LOG_MIN) / LOG_RANGE) * 100);
};

/** Split a speed into the largest unit that keeps the number at 1 or more. */
export const splitSpeed = (speed) => {
    const magnitude = Math.abs(speed);
    const unit = SPEED_UNITS.find((u) => magnitude >= u.days * 0.99) ?? SPEED_UNITS.at(-1);
    return { value: Number((speed / unit.days).toFixed(2)), unitId: unit.id };
};
