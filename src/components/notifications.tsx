"use client";
import { useEffect, useState } from "react";
export function NotificationBridge() {
    useEffect(() => {
        let stopped = false, busy = false;
        async function poll() {
            if (stopped || busy || !("Notification" in window) || Notification.permission !== "granted" || localStorage.getItem("pets-notifications") !== "enabled")
                return;
            busy = true;
            try {
                const response = await fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
                if (!response.ok)
                    return;
                const items = await response.json() as {
                    id: string;
                    title: string;
                    dueDate: string;
                    dueTime: string | null;
                    petId: string;
                }[];
                for (const item of items) {
                    if (stopped)
                        break;
                    try {
                        const notification = new Notification("Pets Hub · Care reminder", { body: `${item.title}\nDue ${item.dueDate?.split("-").reverse().join("-") || "today"}${item.dueTime ? ` at ${item.dueTime} IST` : ""}`, tag: `pets-hub-${item.id}` });
                        notification.onclick = () => { window.focus(); window.location.assign(`/pets/${item.petId}`); notification.close(); };
                    }
                    catch { /* The persistent inbox remains available if the OS suppresses a toast. */ }
                }
            }
            catch { /* Local backend/worker may be stopped; try next interval. */ }
            finally {
                busy = false;
            }
        }
        void poll();
        const timer = setInterval(poll, 30000);
        window.addEventListener("pets-notification-change", poll);
        return () => { stopped = true; clearInterval(timer); window.removeEventListener("pets-notification-change", poll); };
    }, []);
    return null;
}
export function NotificationSettings() {
    const [status, setStatus] = useState("Checking browser support…");
    const [enabled, setEnabled] = useState(false);
    useEffect(() => {
        const ok = "Notification" in window;
        setStatus(ok ? `Browser permission: ${Notification.permission}` : "This browser does not support device notifications. Use the inbox below.");
        setEnabled(ok && Notification.permission === "granted" && localStorage.getItem("pets-notifications") === "enabled");
    }, []);
    async function enable() {
        if (!("Notification" in window))
            return;
        const permission = await Notification.requestPermission();
        setStatus(`Browser permission: ${permission}`);
        const yes = permission === "granted";
        setEnabled(yes);
        localStorage.setItem("pets-notifications", yes ? "enabled" : "disabled");
        window.dispatchEvent(new Event("pets-notification-change"));
    }
    function disable() { localStorage.setItem("pets-notifications", "disabled"); setEnabled(false); }
    return <div className="panel settings-panel">
        <div>
            <span className="eyebrow">ON THIS DEVICE</span>
            <h2>Little nudges, right on time.</h2>
            <p className="muted">Enable device notifications, then keep a Pets Hub tab and the local worker running. Browser throttling and Windows Focus Assist can delay or hide alerts.</p>
            <small aria-live="polite">{status}{enabled ? " · Enabled on this device" : " · Device alerts off"}</small>
        </div>
        <button className={enabled ? "button secondary" : "button"} onClick={enabled ? disable : enable}>{enabled ? "Turn off device alerts" : "Enable device alerts"}</button>
    </div>;
}
