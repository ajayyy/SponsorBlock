import * as React from "react";
import { VideoID } from "../types";
import Config from "../config";
import { Message, MessageResponse } from "../messageTypes";
import { LoadingStatus } from "./PopupComponent";
import { waitFor } from "../../maze-utils/src";

interface SegmentSubmissionComponentProps {
    videoID: VideoID;
    status: LoadingStatus;

    sendMessage: (request: Message) => Promise<MessageResponse>;
}

export const SegmentSubmissionComponent = (props: SegmentSubmissionComponentProps) => {
    const [showSubmitButton, setShowSubmitButton] = React.useState(false);
    const [showStartSegment, setShowStartSegment] = React.useState(false);

    React.useEffect(() => {
        waitFor(() => !!Config.local).then(() => {
            const segments = Config.local!.unsubmittedSegments[props.videoID];
    
            setShowSubmitButton(segments && segments.length > 0);
            setShowStartSegment(!segments || segments[segments.length - 1].segment.length === 2)
        });
    }, [props.videoID]);

    return (
        <div id="mainControls" className={props.status === LoadingStatus.Loading ? "hidden" : ""}>
            <h1 className="sbHeader">
                {chrome.i18n.getMessage("recordTimesDescription")}
            </h1>
            <sub className="sponsorStartHint grey-text">
                {chrome.i18n.getMessage("popupHint")}
            </sub>
            <div style={{ textAlign: "center", margin: "8px 0" }}>
                <button id="sponsorStart" 
                        className="sbMediumButton"
                        style={{ marginRight: "8px" }}
                        onClick={() => {
                            let response: MessageResponse | undefined;
                            props.sendMessage({
                                from: "popup",
                                message: "sponsorStart"
                            }).then((res) => {
                                response = res;
                            });

                            setShowStartSegment(!showStartSegment);
                            setShowSubmitButton(true);

                            // Once data is saved, make sure it is correct
                            setTimeout(() => {
                                const segments = Config.local.unsubmittedSegments[props.videoID];
                                if ((!segments || segments.length === 0) && response && "creatingSegment" in response) {
                                    // Nothing is stored under this videoID, which
                                    // happens when this popup's videoID is stale.
                                    // The content script answered for the video it
                                    // is actually on, so trust its report instead
                                    // of snapping back to the pre-click state.
                                    setShowStartSegment(!response.creatingSegment);
                                    setShowSubmitButton(true);
                                } else {
                                    setShowStartSegment(!segments || segments[segments.length - 1].segment.length === 2);

                                    setShowSubmitButton(segments && segments.length > 0);
                                }
                            }, 200);
                        }}>
                    {showStartSegment ? chrome.i18n.getMessage("sponsorStart") : chrome.i18n.getMessage("sponsorEnd")}
                </button>
                <button id="submitTimes" 
                        className={"sbMediumButton " + (showSubmitButton ? "" : "hidden")}
                        onClick={() => {
                            props.sendMessage({
                                message: "submitTimes"
                            });
                        }}>
                    {chrome.i18n.getMessage("OpenSubmissionMenu")}
                </button>
            </div>
            <span id="submissionHint" className={showSubmitButton ? "" : "hidden"}>
                {chrome.i18n.getMessage("submissionEditHint")}
            </span>
        </div>
    );
};