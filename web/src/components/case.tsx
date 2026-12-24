import type { CSSProperties, ReactNode } from "react";
import { CoverArt } from "@/components/case-faces";
import type { GameSummary } from "@/lib/games";
import { spineTone } from "@/lib/spine-tone";
import { themeVars } from "@/lib/theme";

export type CaseGame = Pick<GameSummary, "name" | "coverUrl" | "theme">;

type CaseProps = {
  game: CaseGame;
  pose?: "standing" | "spine" | "flat";
  out?: boolean;
  turned?: boolean;
  back?: ReactNode;
  topCover?: boolean;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
};

type PoseProps = Omit<CaseProps, "pose" | "style"> & { style: CSSProperties };

function StandingCase({ game, turned, back, eager, className = "", style }: PoseProps) {
  const { name, coverUrl } = game;
  return (
    <div className={`case-box ${className}`} data-turned={turned || undefined} style={style}>
      <div className="case-face case-front" inert={turned}>
        <CoverArt name={name} coverUrl={coverUrl} alt={`${name} cover`} sizes="(max-width: 47.5rem) 13rem, 17rem" eager={eager} />
      </div>
      <div className="case-face case-rear" inert={!turned}>
        {back}
      </div>
      <div aria-hidden="true" className="case-face case-spine">
        <span>{name}</span>
      </div>
      <div aria-hidden="true" className="case-face case-edge" />
      <div aria-hidden="true" className="case-face case-lid" />
    </div>
  );
}

function SpineCase({ game, out, eager, className = "", style }: PoseProps) {
  const { name, coverUrl } = game;
  return (
    <span className={`case-shelf ${className}`} data-out={out || undefined} data-tone={spineTone(name)} style={style}>
      <span className="case-shelf-box">
        <span className="case-shelf-spine">
          <span className="case-shelf-title">{name}</span>
          {coverUrl && (
            <span aria-hidden="true" className="case-shelf-thumb">
              <CoverArt name={name} coverUrl={coverUrl} sizes="4rem" eager={eager} />
            </span>
          )}
        </span>
        <span aria-hidden="true" className="case-shelf-cover">
          <CoverArt name={name} coverUrl={coverUrl} sizes="12rem" eager={eager} />
        </span>
      </span>
    </span>
  );
}

function FlatCase({ game, topCover, eager, className = "", style }: PoseProps) {
  const { name, coverUrl } = game;
  return (
    <span className={`case-flat ${className}`} data-tone={spineTone(name)} data-top={topCover || undefined} style={style}>
      {topCover && (
        <span aria-hidden="true" className="case-flat-cover">
          <CoverArt name={name} coverUrl={coverUrl} sizes="18rem" eager={eager} />
        </span>
      )}
      <span className="case-flat-title">{name}</span>
    </span>
  );
}

const POSES = { standing: StandingCase, spine: SpineCase, flat: FlatCase };

export function Case({ pose = "standing", style, ...props }: CaseProps) {
  const Pose = POSES[pose];
  return <Pose {...props} style={{ ...themeVars(props.game.theme), ...style } as CSSProperties} />;
}
