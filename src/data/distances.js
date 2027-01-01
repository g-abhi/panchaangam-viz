// Yojanas differ between texts. This length comes from the Surya Siddhanta (1.59), which gives the
// Earth a diameter of 1,600 yojanas.

const EARTH_DIAMETER_YOJANAS = 1600;
const EARTH_DIAMETER_KM = 12742;
export const KM_PER_AU = 149597870.7;
export const KM_PER_YOJANA = EARTH_DIAMETER_KM / EARTH_DIAMETER_YOJANAS;
