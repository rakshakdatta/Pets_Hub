import type { Kind } from "./models.ts";
export function everydayFood(kind: Kind, breedName = "") {
    const breed = breedName.toLowerCase();
    const options: Record<Kind, string[]> = {
        DOG: ["Complete everyday dry dog food", "Complete everyday wet dog food", "A label/vet-confirmed mix of complete dry and wet dog food"],
        CAT: ["Complete everyday wet cat food", "Complete everyday dry cat food", "A label/vet-confirmed mix of complete wet and dry cat food"],
        BIRD: ["Complete everyday feed labelled for this bird species"],
        FISH: ["Everyday prepared feed labelled for this fish species"],
        HAMSTER: ["Balanced everyday hamster-specific food mix"],
        RABBIT: ["Feeding hay / grass as the staple, suitable greens and measured rabbit pellets"]
    };
    let breedNote = "Use the exact species, age/life-stage and product label. Breed alone cannot determine a safe daily quantity.";
    if (kind === "DOG") {
        if (/pug|chihuahua|pomeranian|shih|dachshund|toy|maltese/.test(breed))
            breedNote = "For this smaller dog breed, compare ordinary complete foods labelled for its size and life stage. No special daily recipe is required.";
        else if (/labrador|retriever|german|rottweiler|great dane|doberman|mastiff/.test(breed))
            breedNote = "For this larger dog breed, compare ordinary complete foods labelled for its size and life stage. A puppy's needs differ from an adult's; confirm portions from the label or your vet.";
        else
            breedNote = "Indie and mixed-breed dogs can use ordinary complete dog food matched to age, size and individual needs. Breed does not require a special daily menu.";
    }
    if (kind === "CAT")
        breedNote = "Use complete cat food for the cat's life stage, including Indian domestic and pedigree cats. Breed alone is not a reason to prescribe a special diet. Dog food is not a cat-food substitute.";
    if (kind === "BIRD") {
        const name = /budgerigar|budgie/.test(breed) ? "budgerigars" : /cockatiel/.test(breed) ? "cockatiels" : /canary/.test(breed) ? "canaries" : /finch/.test(breed) ? "finches" : "your exact bird species";
        options.BIRD = [`Everyday balanced feed labelled for ${name}`];
        breedNote = "Bird feeds are species-specific. Ask an avian vet about a balanced staple; do not assume a seed-only diet suits every bird.";
    }
    if (kind === "FISH") {
        const name = /goldfish/.test(breed) ? "goldfish" : /guppy/.test(breed) ? "guppies" : /betta/.test(breed) ? "bettas" : "your exact fish species";
        options.FISH = [`Everyday fish feed labelled for ${name}`];
        breedNote = "Choose a species-labelled staple and follow its feeding instructions. Fish do not need a measured drinking-water allowance; aquarium conditions are a separate care task.";
    }
    const water: Record<Kind, string> = {
        DOG: "Keep fresh drinking water available. Enter an intake reference only if your vet provided one; it is not a limit on water access.",
        CAT: "Keep fresh drinking water available throughout the day. Food moisture affects measured drinking; a single breed-based millilitre target would be misleading.",
        BIRD: "Provide clean drinking water in a suitable accessible container. Ask an avian vet about individual requirements; do not ration by a guessed number.",
        FISH: "Plan aquarium water-quality and equipment checks. Do not set drinking-water millilitres for fish.",
        HAMSTER: "Keep fresh drinking water available and check that the dispenser works. Record a measured intake reference only if advised by your vet.",
        RABBIT: "Keep fresh drinking water continuously available. Check bowls/bottles and cleanliness; any measured intake reference must not become a water restriction."
    };
    const sources: Record<Kind, string> = {
        DOG: "https://www.rspca.org.uk/adviceandwelfare/pets/dogs/diet",
        CAT: "https://www.bluecross.org.uk/advice/cat/food-and-weight/cat-food",
        BIRD: "https://www.rspca.org.uk/adviceandwelfare/pets/birds",
        FISH: "https://www.rspca.org.uk/adviceandwelfare/pets/fish",
        HAMSTER: "https://www.bluecross.org.uk/advice/hamster/hamster-care",
        RABBIT: "https://www.rspca.org.uk/adviceandwelfare/pets/rabbits/diet"
    };
    return { options: options[kind], breedNote, water: water[kind], source: sources[kind] };
}
