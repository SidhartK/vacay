"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FeedbackForm } from "./feedback-form";
import { usePackageActions } from "@/hooks/use-package-actions";

interface PackageActionsProps {
  packageId: string;
  onToggleDetails: () => void;
  isExpanded: boolean;
}

export function PackageActions({ packageId, onToggleDetails, isExpanded }: PackageActionsProps) {
  const { logAction } = usePackageActions();
  const [actionState, setActionState] = useState<"interested" | "not_interested" | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  const handleInterested = () => {
    setActionState("interested");
    logAction.mutate({ packageId, type: "interested" });
  };

  const handleNotInterested = () => {
    setActionState("not_interested");
    logAction.mutate({ packageId, type: "not_interested" });
  };

  const handleDetails = () => {
    if (!isExpanded) {
      logAction.mutate({ packageId, type: "viewed_details" });
    }
    onToggleDetails();
  };

  const handleFeedback = (feedback: string) => {
    logAction.mutate({ packageId, type: "feedback", feedback });
    setFeedbackGiven(true);
    setShowFeedback(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Button
          variant={actionState === "interested" ? "default" : "outline"}
          size="sm"
          onClick={handleInterested}
          className="text-xs"
        >
          {actionState === "interested" ? "👍 Interested" : "👍"}
        </Button>
        <Button
          variant={actionState === "not_interested" ? "destructive" : "outline"}
          size="sm"
          onClick={handleNotInterested}
          className="text-xs"
        >
          {actionState === "not_interested" ? "👎 Not for me" : "👎"}
        </Button>
        <Button variant="outline" size="sm" onClick={handleDetails} className="text-xs">
          {isExpanded ? "Hide Details" : "Details"}
        </Button>
        {!feedbackGiven && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFeedback(!showFeedback)}
            className="text-xs"
          >
            💬 Feedback
          </Button>
        )}
        {feedbackGiven && (
          <span className="text-xs text-muted-foreground">✓ Feedback sent</span>
        )}
      </div>
      {showFeedback && (
        <FeedbackForm onSubmit={handleFeedback} onCancel={() => setShowFeedback(false)} />
      )}
    </div>
  );
}
