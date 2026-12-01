import { EventMethods, StatusProps, SessionInfo } from "@/types/appointments";

type Props = {
    eventMethods: EventMethods;
    statusProps: StatusProps;
    sessionInfo: SessionInfo;
};

export default function SessionButtons({ eventMethods, statusProps, sessionInfo }: Props) {
    if (!sessionInfo || eventMethods.apiResponse) return null;

    const { menuMode } = eventMethods;

    return (
        <div className="flex flex-col-reverse w-full px-3 py-3 border-t border-secondary bg-gray-50 gap-2">
            {menuMode === "create" || menuMode === "edit" ? (
                <button
                    type="button"
                    onClick={ menuMode === "create" ? eventMethods.handleSchedule : eventMethods.handleUpdateSession}
                    disabled={
                        !sessionInfo.date ||
                        !sessionInfo.start ||
                        sessionInfo.status === "CANCELLED" ||
                        eventMethods.apiResponse !== null
                    }
                    className="w-full rounded-2xl p-2 border bg-accent hover:scale-105 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {statusProps.isScheduling
                        ? menuMode === "create"
                            ? "Booking..."
                            : "Updating..."
                        : menuMode === "create"
                            ? "Book Session"
                            : "Save Changes"}
                </button>
            ) : (
                <div className="flex flex-col gap-2">

                    {menuMode === "view" && (
                        <button
                            type="button"
                            onClick={eventMethods.clickReschedule}
                            disabled={sessionInfo.status === "CANCELLED"}
                            className="w-full rounded-xl p-2 border bg-primaryOne text-white hover:scale-105 font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                        >
                            Reschedule
                        </button>
                    )}

                    <div className="flex flex-row gap-2">
                        {sessionInfo.status === "PENDING" && (
                            <button
                                type="button"
                                onClick={eventMethods.handleConfirm}
                                className="w-full rounded-xl p-2 border border-green-600 text-green-600 hover:bg-green-50 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {statusProps.isConfirming ? "Confirming..." : "Confirm"}
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={
                                menuMode === "view"
                                    ? eventMethods.clickCancel
                                    : eventMethods.handleCancel
                            }
                            disabled={sessionInfo.status === "CANCELLED"}
                            className="w-full rounded-xl p-2 border border-red-600 text-red-600 hover:bg-red-50 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {statusProps.isCancelling && menuMode === "cancel"
                                ? "Cancelling..."
                                : menuMode === "cancel"
                                    ? "Cancel"
                                    : "Cancel"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
