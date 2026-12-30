# The app's units by Pearson's subject name, and the first exam year of each unit's current specification.
SUBJECTS = {
    "Mathematics": "WDM11 WFM01 WFM02 WFM03 WMA11 WMA12 WMA13 WMA14 WME01 WME02 WST01 WST02",
    "History": "WHI01 WHI02 WHI03 WHI04",
    "Business": "WBS11 WBS12 WBS13 WBS14",
    "Biology": "WBI11 WBI12 WBI13 WBI14 WBI15 WBI16",
    "Chemistry": "WCH11 WCH12 WCH13 WCH14 WCH15 WCH16",
    "Physics": "WPH11 WPH12 WPH13 WPH14 WPH15 WPH16",
    "English-Literature": "WET01 WET02 WET03 WET04",
    "German": "WGN02 WGN04",
    "French": "WFR02 WFR04",
    "Geography": "WGE01 WGE02 WGE03 WGE04",
}
UNITS = {u for units in SUBJECTS.values() for u in units.split()}
# Units 1 and 3 of German and French are speaking exams, which the app leaves out.
# First exam of each current specification, where the same codes were used before: (year, month).
FIRST = {
    "WHI": (2016, 1),
    "WET01": (2016, 6), "WET02": (2016, 6), "WET03": (2017, 1), "WET04": (2017, 1),
    "WGN02": (2017, 6), "WGN04": (2018, 6),
    "WFR02": (2017, 6), "WFR04": (2018, 6),
    "WGE01": (2017, 6), "WGE02": (2017, 6), "WGE03": (2018, 1), "WGE04": (2018, 1),
}
MONTH = {"January": 1, "June": 6, "October": 10, "November": 11}


def current(unit, year, series):
    """Whether a paper belongs to the unit's current specification."""
    first = FIRST.get(unit) or FIRST.get(unit[:3]) or (2019, 1)
    return (year, MONTH[series]) >= first
