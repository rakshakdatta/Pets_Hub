export const VACCINE_SOURCE = "https://wsava.org/wp-content/uploads/2024/04/WSAVA-Vaccination-guidelines-2024.pdf";
export const vaccineTemplates = [
    ...["Distemper", "Adenovirus", "Parvovirus", "Rabies (India)"].map(title => ({ species: "DOG", title, isCore: true })),
    ...["Panleukopenia", "Calicivirus", "Herpesvirus", "Rabies (India)"].map(title => ({ species: "CAT", title, isCore: true })),
    ...["Bordetella — discuss risk with your vet", "Parainfluenza — discuss risk with your vet"].map(title => ({ species: "DOG", title, isCore: false })),
    { species: "CAT", title: "FeLV — ask your vet about age and risk classification", isCore: false },
    { species: "RABBIT", title: "Vaccination review — local availability and advice", isCore: false }
];
// No ages, doses, due dates or repeat intervals are supplied by the application.
