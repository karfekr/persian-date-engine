import type { Locale } from "./types";

/** Season names keyed by locale and 1-based season number (1–4). */
export const SEASONS: Readonly<Record<Locale, Readonly<Record<number, string>>>> = {
	fa: {
		1: "بهار",
		2: "تابستان",
		3: "پاییز",
		4: "زمستان",
	},
	en: {
		1: "Spring",
		2: "Summer",
		3: "Autumn",
		4: "Winter",
	},
};

/** Jalali month names keyed by locale and 1-based month number (1–12). */
export const JALALI_MONTHS: Readonly<Record<Locale, Readonly<Record<number, string>>>> = {
	fa: {
		1: "فروردین",
		2: "اردیبهشت",
		3: "خرداد",
		4: "تیر",
		5: "مرداد",
		6: "شهریور",
		7: "مهر",
		8: "آبان",
		9: "آذر",
		10: "دی",
		11: "بهمن",
		12: "اسفند",
	},
	en: {
		1: "Farvardin",
		2: "Ordibehesht",
		3: "Khordad",
		4: "Tir",
		5: "Mordad",
		6: "Shahrivar",
		7: "Mehr",
		8: "Aban",
		9: "Azar",
		10: "Dey",
		11: "Bahman",
		12: "Esfand",
	},
};

/** Gregorian month names keyed by locale and 1-based month number (1–12). */
export const GREGORIAN_MONTHS: Readonly<Record<Locale, Readonly<Record<number, string>>>> = {
	fa: {
		1: "ژانویه",
		2: "فوریه",
		3: "مارس",
		4: "آوریل",
		5: "مه",
		6: "ژوئن",
		7: "جولای",
		8: "اوت",
		9: "سپتامبر",
		10: "اکتبر",
		11: "نوامبر",
		12: "دسامبر",
	},
	en: {
		1: "January",
		2: "February",
		3: "March",
		4: "April",
		5: "May",
		6: "June",
		7: "July",
		8: "August",
		9: "September",
		10: "October",
		11: "November",
		12: "December",
	},
};

/** Weekday names keyed by locale and 1-based weekday number (1 = Saturday … 7 = Friday). */
export const WEEKDAYS: Readonly<Record<Locale, Readonly<Record<number, string>>>> = {
	fa: {
		1: "شنبه",
		2: "یکشنبه",
		3: "دوشنبه",
		4: "سه‌شنبه",
		5: "چهارشنبه",
		6: "پنج‌شنبه",
		7: "جمعه",
	},
	en: {
		1: "Saturday",
		2: "Sunday",
		3: "Monday",
		4: "Tuesday",
		5: "Wednesday",
		6: "Thursday",
		7: "Friday",
	},
};
