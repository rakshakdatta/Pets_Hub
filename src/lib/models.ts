export type Kind = "DOG" | "CAT" | "BIRD" | "FISH" | "HAMSTER" | "RABBIT";
export type Traits = {
    lifespan?: string | null;
    size?: string | null;
    temperament?: string | null;
    diet?: string | null;
    unsafeFoods?: string | null;
    housing?: string | null;
    scientificName?: string;
    photo?: string | null;
    photoSource?: string;
    references?: string[];
};
export type BreedView = {
    id: string;
    species: Kind;
    name: string;
    source: string;
    traits: Traits;
};
export type DietPlan = {
    foodName: string;
    dailyGrams: number | null;
    waterMl: number | null;
    source: string | null;
    confirmed: boolean;
    meals: {
        time: string;
        label: string;
    }[];
    waterTimes: string[];
    notes: string | null;
    generated?: boolean;
    routineVersion?: number;
    remindersEnabled?: boolean;
    activatedAt?: string;
    routine?: {
        key: string;
        title: string;
        time: string;
        repeatEveryDays: number;
    }[];
    references?: string[];
    continuousFood?: string | null;
};
export type PetView = {
    id: string;
    name: string;
    species: Kind;
    birthDate: string | null;
    breedId: string | null;
    customBreed: string | null;
    dietPlan: DietPlan | null;
    photoId: string | null;
    allergies: string | null;
    usualVet: string | null;
    vetPhone: string | null;
    emergencyName: string | null;
    emergencyPhone: string | null;
    lifeStage: string | null;
    sizeLabel: string | null;
    measurements: string | null;
    notes: string | null;
    breed: BreedView | null;
    tasks?: TaskView[];
};
export type TaskView = {
    id: string;
    petId: string;
    type: "CARE" | "VACCINE";
    title: string;
    dueDate: string | null;
    dueTime: string | null;
    planKey: string | null;
    repeatEveryDays: number | null;
    isCore: boolean;
    completedAt: string | null;
    skippedAt: string | null;
    source: string | null;
    vetConfirmed: boolean;
    notes: string | null;
    pet: PetView;
    reminder?: {
        status: string;
    } | null;
};
export type ReminderView = {
    id: string;
    queuedAt: string;
    deliveredAt: string | null;
    readAt: string | null;
    status: string;
    task: TaskView;
};
export type DashboardView = {
    pets: PetView[];
    tasks: TaskView[];
    reminders: ReminderView[];
    totalOpen: number;
    completed: number;
};
export type Vet = {
    id: string;
    name: string;
    lat: number;
    lon: number;
    address: string;
    phone: string | null;
};
export type City = {
    name: string;
    lat: number;
    lon: number;
};
export type FoodProduct = {
    code: string;
    name: string;
    brand: string;
    categories: string;
};
export type ActivityView = {
    id: string;
    petId: string;
    taskId: string | null;
    kind: string;
    title: string;
    status: string;
    quantity: string | null;
    unit: string | null;
    notes: string | null;
    happenedAt: string;
};
export type StockView = {
    id: string;
    name: string;
    remainingGrams: string;
    dailyGrams: string | null;
    lowDays: number;
    expiresOn: string | null;
    notes: string | null;
    estimate: {
        days: number | null;
        runOutDate: string | null;
        low: boolean;
    };
};
export type AssetView = {
    id: string;
    name: string;
    mime: string;
    size: number;
    kind: string;
};
export type RecordView = {
    id: string;
    type: string;
    title: string;
    recordDate: string;
    vetName: string | null;
    notes: string | null;
    source: string | null;
    assets: AssetView[];
};
export type FavouriteView = {
    id: string;
    name: string;
    category: string;
    url: string;
    notes: string | null;
};
export type OrganizerView = {
    pet: PetView;
    tasks: TaskView[];
    activities: ActivityView[];
    stock: StockView[];
    records: RecordView[];
    favourites: FavouriteView[];
};
