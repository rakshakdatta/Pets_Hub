"use client";
import { useActionState, useState } from "react";
import { dietAction } from "@/app/actions";
import type { PetView } from "@/lib/models";
import { everydayFood } from "@/lib/everyday-food";
import { splitPortions } from "@/lib/portions";
export function DietForm({ pet }: {
    pet: PetView;
}) {
    const plan = pet.dietPlan, ref = everydayFood(pet.species, pet.customBreed || pet.breed?.name);
    const [food, setFood] = useState(plan?.foodName || ref.options[0]);
    const [meals, setMeals] = useState(plan?.meals || [{ time: "", label: "Meal 1" }]);
    const [grams, setGrams] = useState(plan?.dailyGrams?.toString() || "");
    const [routine, setRoutine] = useState(plan?.routine || []);
    const [state, action, pending] = useActionState(dietAction.bind(null, pet.id), {});
    const portions = splitPortions(grams ? Number(grams) : null, meals.length);
    return <form className="form-stack" action={action}>
        <section className="panel">
            <span className="eyebrow">EDIT EVERYDAY FOOD</span>
            <h2>A familiar staple.</h2>
            <p className="muted">{ref.breedNote} No special daily treats or fancy recipes are needed.</p>
            <div className="city-chips">{ref.options.map(o => <button type="button" className="button secondary" key={o} onClick={() => setFood(o)}>{o}</button>)}</div>
            <label>Food / product you actually use<input name="foodName" value={food} onChange={e => setFood(e.target.value)} required maxLength={160} />
            </label>
            <small>For homemade diets, ask a vet or veterinary nutritionist to confirm a balanced plan. The app does not generate recipes or therapeutic diets.</small>
        </section>
        <section className="panel form-stack">
            <span className="eyebrow">OPTIONAL · CONFIRMED PORTIONS</span>
            <label>Total daily food (grams, optional)<input type="number" name="dailyGrams" min="0.01" max="1000000" step="0.01" value={grams} onChange={e => setGrams(e.target.value)} placeholder="From the food label or your vet — leave unknown values blank" />
            </label>
            <label>Label / vet source<input name="source" defaultValue={plan?.source || ""} maxLength={500} placeholder="Product, life-stage label, or vet and confirmed plan" />
            </label>
            <label className="checkbox">
                <input type="checkbox" name="confirmed" defaultChecked={plan?.confirmed} />I checked these quantities against the product label / my vet’s plan.</label>
            <small>Age, weight, activity, health and food energy density matter. Breed alone does not determine a safe portion. Splitting the amount below is arithmetic, not a diet recommendation.</small>
        </section>
        <section className="panel form-stack">
            <span className="eyebrow">EDIT MEAL TIMES</span>
            <p className="muted">Choose the number and timing of meals appropriate for your pet’s confirmed plan. All times are in Asia/Kolkata.</p>
            <label>Meal slots<select value={meals.length} onChange={e => setMeals(Array.from({ length: Number(e.target.value) }, (_, i) => meals[i] || { time: "", label: `Meal ${i + 1}` }))}>{[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}</select>
            </label>
            <input type="hidden" name="meals" value={JSON.stringify(meals)} />{meals.map((meal, i) => <div className="form-grid" key={i}>
                <label>Meal {i + 1} name<input value={meal.label} maxLength={80} required onChange={e => setMeals(meals.map((m, j) => j === i ? { ...m, label: e.target.value } : m))} />
                </label>
                <label>Time{portions[i] !== null && Number.isFinite(portions[i]) ? ` · ${portions[i]} g from your daily amount` : ""}<input type="time" required value={meal.time} onChange={e => setMeals(meals.map((m, j) => j === i ? { ...m, time: e.target.value } : m))} />
                </label>
            </div>)}</section>
        <section className="panel form-stack">
            <span className="eyebrow">EDIT {pet.species === "FISH" ? "AQUARIUM WATER CHECKS" : "WATER THROUGHOUT THE DAY"}</span>
            <p className="notice">{ref.water}</p>{pet.species !== "FISH" && <label>Vet-provided daily intake reference (ml, optional)<input name="waterMl" type="number" min="0.01" max="1000000" step="0.01" defaultValue={plan?.waterMl || ""} placeholder="Leave blank unless your vet has provided a reference" />
                <small>A reference for monitoring, never a drinking-water ration.</small>
            </label>}<label>{pet.species === "FISH" ? "Aquarium-check times" : "Water-check / refill times"} (optional, comma separated)<input name="waterTimes" defaultValue={plan?.waterTimes.join(", ") || ""} placeholder="HH:mm, HH:mm" />
                <small>These are check reminders, not the only times water should be available.</small>
            </label>
        </section>
        <section className="panel form-stack">
            <span className="eyebrow">EDIT {pet.species === "DOG" ? "WALKS, PLAY & DAILY CARE" : "SPECIES-SPECIFIC ACTIVITIES"}</span>
            <input type="hidden" name="routine" value={JSON.stringify(routine)} />{routine.map((r, i) => <div key={r.key} className="form-grid">
                <label>Activity<input value={r.title} maxLength={160} required onChange={e => setRoutine(routine.map((v, j) => j === i ? { ...v, title: e.target.value } : v))} />
                </label>
                <label>Time<input type="time" value={r.time} required onChange={e => setRoutine(routine.map((v, j) => j === i ? { ...v, time: e.target.value } : v))} />
                    <button type="button" className="small-link danger" onClick={() => setRoutine(routine.filter((_, j) => i !== j))}>Remove activity</button>
                </label>
            </div>)}<button type="button" className="button secondary" disabled={routine.length >= 12} onClick={() => setRoutine([...routine, { key: `custom-${Date.now()}`, title: "Daily care", time: "17:00", repeatEveryDays: 1 }])}>Add an activity +</button>
        </section>
        <section className="panel form-stack">
            <span className="eyebrow">SAVE YOUR CHANGES</span>
            <label>Notes<textarea name="notes" rows={3} maxLength={1000} defaultValue={plan?.notes || ""} />
            </label>
            <label className="checkbox">
                <input type="checkbox" name="createReminders" defaultChecked={plan?.remindersEnabled !== false} />Enable this daily routine and device reminders</label>
            <p className="muted">Keep the worker and a permitted app tab running. Re-saving updates open plan reminders rather than duplicating them.</p>{state.error && <p className="notice error" role="alert">{state.error}</p>}{state.success && <p className="notice" role="status">{state.success}</p>}<button className="button" disabled={pending}>{pending ? "Saving changes…" : "Save routine changes"}</button>
            <a className="small-link" href={ref.source} target="_blank" rel="noreferrer">Read the general-care source ↗</a>
        </section>
    </form>;
}
