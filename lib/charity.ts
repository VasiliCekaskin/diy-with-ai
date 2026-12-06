/**
 * Organizations doing direct, right-now help that the author is proud to support.
 * Verified 2026-12-06 on each organization's own website; DZI status from the DZI Spenden-Siegel A–Z list.
 * Seal notes are neutral facts, not ratings. See docs/provider-research.md.
 */
import { t } from './guide';
import type { Locale } from './types';

/**
 * Percentage of every "let me do it" job that goes to one of these organizations (the customer picks).
 * `null` = not set yet: the page then says "a share" without a number. Set the real number before relying on it.
 */
export const DONATION_PERCENT: number | null = null;

export type CharityArea = 'animals' | 'children' | 'poverty';
export interface Charity { name: string; url: string; donate: string; area: CharityArea; what: [string, string]; seal: [string, string] }

export const CHARITIES: Charity[] = [
  { area: 'animals', name: 'Welttierschutzgesellschaft (WTG)', url: 'https://welttierschutz.org/', donate: 'https://welttierschutz.org/secure/spenden/tieren-helfen/',
    what: ['Mobile Tierkliniken, eine Notfallklinik in Südafrika, Hilfe für Straßentiere und ein Nothilfefonds für akute Notlagen.', 'Mobile animal clinics, an emergency clinic in South Africa, help for street animals and an emergency fund for acute crises.'],
    seal: ['Kein DZI-Siegel; Mitglied der Initiative Transparente Zivilgesellschaft', 'No DZI seal; member of the Transparent Civil Society Initiative'] },
  { area: 'animals', name: 'VIER PFOTEN', url: 'https://www.vier-pfoten.de/', donate: 'https://www.vier-pfoten.de/',
    what: ['Schutzzentren wie der Bärenwald Müritz und die Wildtierstation TIERART, dazu Tiernothilfe in Katastrophen- und Kriegsgebieten.', 'Sanctuaries such as Bärenwald Müritz and the TIERART wildlife station, plus emergency animal aid in disaster and war zones.'],
    seal: ['Kein DZI-Siegel; Mitglied im Deutschen Spendenrat und der Initiative Transparente Zivilgesellschaft', 'No DZI seal; member of Deutscher Spendenrat and the Transparent Civil Society Initiative'] },
  { area: 'animals', name: 'Deutscher Tierschutzbund', url: 'https://www.tierschutzbund.de/', donate: 'https://www.tierschutzbund.de/helfen/spenden/jetzt-spenden/',
    what: ['Dachverband der Tierheime mit eigenen Auffangstationen. Tipp: Über den Tierheim-Finder findest du das Tierheim bei dir um die Ecke.', 'Umbrella body for animal shelters with its own rescue stations. Tip: use its shelter finder to find the shelter around the corner.'],
    seal: ['Kein DZI-Siegel; Siegel „Geprüfte Transparenz“ des Deutschen Spendenrats', 'No DZI seal; “Geprüfte Transparenz” seal of Deutscher Spendenrat'] },
  { area: 'children', name: 'brotZeit e.V.', url: 'https://www.brotzeitfuerkinder.com/', donate: 'https://www.brotzeitfuerkinder.com/spenden',
    what: ['Kostenloses Frühstück vor dem Unterricht an rund 490 Grund- und Förderschulen in Deutschland – vorbereitet von ehrenamtlichen Senior:innen.', 'Free breakfast before lessons at about 490 primary and special-needs schools in Germany – prepared by volunteer seniors.'],
    seal: ['Kein DZI-Siegel; empfohlen von PHINEO, Mitglied der Initiative Transparente Zivilgesellschaft', 'No DZI seal; recommended by PHINEO, member of the Transparent Civil Society Initiative'] },
  { area: 'children', name: 'Off Road Kids Stiftung', url: 'https://offroadkids.de/', donate: 'https://offroadkids.de/spender/jetzt-online-spenden',
    what: ['Streetwork für obdachlose junge Menschen in Deutschland seit 1993: Nothilfe, Beratung, Wohnung, Gesundheit, Schule.', 'Street work for homeless young people in Germany since 1993: emergency help, counselling, housing, health, school.'],
    seal: ['Kein DZI-Siegel; empfohlen von PHINEO, Mitglied der Initiative Transparente Zivilgesellschaft', 'No DZI seal; recommended by PHINEO, member of the Transparent Civil Society Initiative'] },
  { area: 'children', name: 'SOS-Kinderdörfer weltweit', url: 'https://www.sos-kinderdoerfer.de/', donate: 'https://www.sos-kinderdoerfer.de/spende',
    what: ['Ein Zuhause und Familienhilfe für verlassene und gefährdete Kinder in über 130 Ländern, dazu humanitäre Nothilfe.', 'A home and family support for abandoned and at-risk children in more than 130 countries, plus humanitarian emergency aid.'],
    seal: ['DZI-Spenden-Siegel ✓', 'DZI donation seal ✓'] },
  { area: 'children', name: 'UNICEF Deutschland', url: 'https://www.unicef.de/', donate: 'https://www.unicef.de/spenden/jetzt-spenden',
    what: ['Nothilfe für Kinder in über 190 Ländern – z. B. therapeutische Erdnusspaste für akut mangelernährte Kinder.', 'Emergency help for children in more than 190 countries – e.g. therapeutic peanut paste for acutely malnourished children.'],
    seal: ['DZI-Spenden-Siegel ✓', 'DZI donation seal ✓'] },
  { area: 'poverty', name: 'Tafel Düsseldorf', url: 'https://www.tafel-duesseldorf.de/', donate: 'https://meine.tafel-duesseldorf.de/spenden/',
    what: ['Rettet überschüssige Lebensmittel und gibt sie kostenlos an Menschen und Familien mit wenig Geld in Düsseldorf – seit 1994.', 'Rescues surplus food and gives it free to people and families on low incomes in Düsseldorf – since 1994.'],
    seal: ['Lokale Tafel ohne eigenes DZI-Siegel; der Dachverband Tafel Deutschland trägt es', 'Local food bank without its own DZI seal; the umbrella Tafel Deutschland holds it'] },
  { area: 'poverty', name: 'fiftyfifty (Düsseldorf)', url: 'https://www.fiftyfifty-galerie.de/', donate: 'https://www.fiftyfifty-galerie.de/spenden',
    what: ['Straßenzeitung von obdachlosen Verkäufer:innen (die Hälfte des Preises bleibt bei ihnen), Streetwork, Beratung und Housing First – eigene Wohnungen statt Notunterkunft.', 'A street paper sold by homeless vendors (half the price stays with them), street work, counselling and Housing First – own flats instead of shelters.'],
    seal: ['Kein DZI-Siegel', 'No DZI seal'] },
  { area: 'poverty', name: 'Ärzte der Welt', url: 'https://www.aerztederwelt.org/', donate: 'https://www.aerztederwelt.org/jetzt-spenden/',
    what: ['Medizinische Hilfe für Menschen ohne Krankenversicherung in Deutschland und weltweit – auch für obdachlose Menschen.', 'Medical care for people without health insurance in Germany and worldwide – including homeless people.'],
    seal: ['DZI-Spenden-Siegel ✓', 'DZI donation seal ✓'] },
  { area: 'poverty', name: 'Malteser – Obdachlosenhilfe', url: 'https://www.malteser.de/', donate: 'https://www.malteser.de/spenden-helfen/online-spenden.html',
    what: ['Kältebus und Winterhilfe auf der Straße (Decken, heiße Getränke) und Medizin für Menschen ohne Krankenversicherung.', 'Cold-weather bus and winter help on the street (blankets, hot drinks) and medicine for people without health insurance.'],
    seal: ['Kein DZI-Siegel für den Hilfsdienst; Mitglied im Deutschen Spendenrat', 'No DZI seal for the relief service; member of Deutscher Spendenrat'] },
];

export const areaTitle = (locale: Locale, a: CharityArea) => ({
  animals: t(locale, 'Tieren helfen', 'Helping animals'),
  children: t(locale, 'Kindern helfen', 'Helping children'),
  poverty: t(locale, 'Gegen Hunger, Kälte und Obdachlosigkeit', 'Against hunger, cold and homelessness'),
}[a]);
