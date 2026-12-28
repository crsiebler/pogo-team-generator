'use client';

import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Button } from '@crsiebler/ui';
import { exportTeam, type TeamAcquisitionRequirements } from '@/lib/export';
import { useToast } from '@/lib/hooks/useToast';
import type { RosterMovesetAssignment } from '@/lib/types';

interface ExportButtonProps {
  team: string[];
  movesetAssignment: RosterMovesetAssignment;
  acquisitionRequirementsBySpeciesId: TeamAcquisitionRequirements;
  disabled?: boolean;
}

/**
 * Button to copy team export to clipboard
 * Shows success toast when copied
 */
export function ExportButton({
  team,
  movesetAssignment,
  acquisitionRequirementsBySpeciesId,
  disabled = false,
}: ExportButtonProps): ReactElement {
  const text = team.length
    ? exportTeam(team, movesetAssignment, acquisitionRequirementsBySpeciesId)
    : '';
  return <CopyExport key={text} text={text} disabled={disabled || !text} />;
}
function CopyExport({ text, disabled }: { text: string; disabled: boolean }) {
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [failed, setFailed] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const { showToast } = useToast();
  async function handleExport() {
    if (disabled || isCopying) return;
    setIsCopying(true);
    try {
      await navigator.clipboard.writeText(text);
      if (!mounted.current) return;
      setFailed(false);
      showToast('Team Copied');
    } catch {
      if (!mounted.current) return;
      setFailed(true);
      showToast('Failed to copy team', 'error');
    } finally {
      if (mounted.current) setIsCopying(false);
    }
  }
  return (
    <div className="max-w-full min-w-0">
      <Button
        variant="secondary"
        onClick={handleExport}
        disabled={disabled}
        pending={isCopying}
        aria-label="Copy team export to clipboard"
      >
        <svg
          aria-hidden="true"
          className="inline-block size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
          />
        </svg>
        {isCopying ? 'Copying...' : 'Copy Team Export'}
      </Button>
      {failed && (
        <textarea
          aria-label="Team export for manual copy"
          className="block w-full"
          readOnly
          value={text}
          onFocus={(event) => event.target.select()}
        />
      )}
    </div>
  );
}
