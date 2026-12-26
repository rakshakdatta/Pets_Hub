import { backend } from "@/lib/backend";
import type { PetView, TaskView } from "@/lib/models";
import { TaskForm } from "@/components/forms";
import { notFound } from "next/navigation";
export default async function EditTask({ params }: {
    params: Promise<{
        id: string;
    }>;
}) {
    const { id } = await params;
    const [task, pets] = await Promise.all([backend<TaskView>(`/tasks/${encodeURIComponent(id)}`).catch(() => null), backend<PetView[]>("/pets")]);
    if (!task || task.completedAt)
        notFound();
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">KEEP THE PLAN UP TO DATE</span>
                <h1>Edit care task</h1>
            </div>
        </div>
        <TaskForm task={task} pets={pets} />
    </>;
}
