'use client';

interface FmbParcelSketchProps {
  surveyNo: string;
  subdivisionNo?: string;
  pattaNo?: string;
  areaSqFt: number;
  areaCents: number;
  classification: string;
  village: string;
  compact?: boolean;
}

export function FmbParcelSketch({
  surveyNo,
  subdivisionNo,
  pattaNo,
  areaSqFt,
  areaCents,
  classification,
  village,
  compact = false,
}: FmbParcelSketchProps) {
  // Derive realistic frontage x depth from areaSqFt for visual CAD accuracy
  const frontage = areaSqFt >= 10000 ? 150 : areaSqFt >= 2200 ? 40 : 30;
  const depth = Math.max(30, Math.round(areaSqFt / frontage));
  const isAgri = classification.includes('Wet') || classification.includes('Dry');

  return (
    <div
      className={`relative w-full overflow-hidden rounded-md border bg-muted/30 ${
        compact ? 'h-40' : 'h-52'
      }`}
    >
      {/* Subtle surveyor blueprint grid */}
      <svg
        viewBox="0 0 400 180"
        className="h-full w-full"
        role="img"
        aria-label={`FMB Survey Sketch for Survey No. ${surveyNo}`}
      >
        <defs>
          <pattern id={`grid-${surveyNo}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.07"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="400" height="180" fill={`url(#grid-${surveyNo})`} />

        {/* Road / Access Strip at bottom */}
        <rect
          x="20"
          y="142"
          width="360"
          height="22"
          rx="2"
          fill="currentColor"
          fillOpacity="0.06"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeDasharray="4 3"
        />
        <text
          x="200"
          y="156"
          textAnchor="middle"
          fontSize="9"
          fontFamily="monospace"
          fill="currentColor"
          fillOpacity="0.65"
        >
          {isAgri ? '20 FT PANCHAYAT / CANAL ACCESS ROAD' : '30 FT BLACKTOP MUNICIPAL ROAD'}
        </text>

        {/* Adjoining neighbour parcels */}
        <rect
          x="24"
          y="28"
          width="74"
          height="104"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeDasharray="3 3"
        />
        <text
          x="61"
          y="82"
          textAnchor="middle"
          fontSize="8"
          fontFamily="monospace"
          fill="currentColor"
          fillOpacity="0.4"
        >
          ADJ. PLOT
        </text>

        <rect
          x="302"
          y="28"
          width="74"
          height="104"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeDasharray="3 3"
        />
        <text
          x="339"
          y="82"
          textAnchor="middle"
          fontSize="8"
          fontFamily="monospace"
          fill="currentColor"
          fillOpacity="0.4"
        >
          ADJ. PLOT
        </text>

        {/* Target Parcel Polygon */}
        <rect
          x="108"
          y="24"
          width="184"
          height="110"
          fill="currentColor"
          fillOpacity="0.04"
          stroke="currentColor"
          strokeWidth="1.75"
        />

        {/* Corner Survey Stones */}
        <circle cx="108" cy="24" r="3" fill="currentColor" />
        <circle cx="292" cy="24" r="3" fill="currentColor" />
        <circle cx="108" cy="134" r="3" fill="currentColor" />
        <circle cx="292" cy="134" r="3" fill="currentColor" />

        {/* Dimension labels */}
        <text
          x="200"
          y="18"
          textAnchor="middle"
          fontSize="9"
          fontFamily="monospace"
          fill="currentColor"
          fillOpacity="0.75"
        >
          {frontage} ft
        </text>
        <text
          x="298"
          y="82"
          fontSize="9"
          fontFamily="monospace"
          fill="currentColor"
          fillOpacity="0.75"
        >
          {depth} ft
        </text>

        {/* Center FMB Stamp */}
        <text
          x="200"
          y="68"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fontFamily="monospace"
          fill="currentColor"
        >
          S.No {surveyNo}
          {subdivisionNo ? ` (${subdivisionNo})` : ''}
        </text>
        <text
          x="200"
          y="84"
          textAnchor="middle"
          fontSize="9.5"
          fontFamily="monospace"
          fill="currentColor"
          fillOpacity="0.7"
        >
          {areaSqFt.toLocaleString('en-IN')} sq.ft ({areaCents} cents)
        </text>
        <text
          x="200"
          y="100"
          textAnchor="middle"
          fontSize="8.5"
          fontFamily="monospace"
          fill="currentColor"
          fillOpacity="0.55"
        >
          Patta #{pattaNo || 'Pending'} • {village}
        </text>

        {/* Compass North */}
        <g transform="translate(362, 18)">
          <circle cx="0" cy="0" r="10" fill="none" stroke="currentColor" strokeOpacity="0.3" />
          <path d="M 0 -6 L 3 4 L 0 2 L -3 4 Z" fill="currentColor" fillOpacity="0.75" />
          <text
            x="0"
            y="-12"
            textAnchor="middle"
            fontSize="7"
            fontFamily="monospace"
            fill="currentColor"
            fillOpacity="0.7"
          >
            N
          </text>
        </g>
      </svg>
    </div>
  );
}
