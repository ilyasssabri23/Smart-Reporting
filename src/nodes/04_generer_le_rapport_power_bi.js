// ===== Générer le rapport Power BI (.pbip) : tables, liens, mesures DAX et visuels choisis par Gemini =====
const NOM = 'Rapport_IA';
const THEME_NAME = 'Fluent2-CY26SU08';
const THEME = "{\"name\":\"Fluent 2 (Preview)\",\"dataColors\":[\"#118DFF\",\"#12239E\",\"#E66C37\",\"#6B007B\",\"#E044A7\",\"#744EC2\",\"#D9B300\",\"#D64550\",\"#197278\",\"#1AAB40\",\"#15C6F4\",\"#4092FF\",\"#FFA058\",\"#BE5DC9\",\"#F472D0\",\"#B5A1FF\",\"#C4A200\",\"#FF8080\",\"#00DBBC\",\"#5BD667\",\"#0091D5\",\"#4668C5\",\"#FF6300\",\"#99008A\",\"#EC008C\",\"#533285\",\"#99700A\",\"#FF4141\",\"#1F9A85\",\"#25891C\",\"#0057A2\",\"#002050\"],\"foreground\":\"#242424\",\"foregroundNeutralSecondary\":\"#616161\",\"foregroundNeutralTertiary\":\"#BDBDBD\",\"foregroundNeutralLight\":\"#707070\",\"background\":\"#FFFFFF\",\"backgroundLight\":\"#C8C6C4\",\"backgroundNeutral\":\"#C7C7C7\",\"backgroundDark\":\"#E6E6E6\",\"secondaryBackground\":\"#F5F5F5\",\"tableAccent\":\"#118DFF\",\"accent\":\"#0A5599\",\"shapeStroke\":\"#D1D1D1\",\"disabledText\":\"#B3B3B3\",\"good\":\"#9FD89F\",\"neutral\":\"#FDCFB4\",\"bad\":\"#EEACB2\",\"maximum\":\"#D4EDFC\",\"center\":\"#FAFAFA\",\"minimum\":\"#FCE4D6\",\"null\":\"#FF7F48\",\"hyperlink\":\"#0078d4\",\"visitedHyperlink\":\"#0078d4\",\"textClasses\":{\"callout\":{\"fontSize\":21,\"fontFace\":\"Segoe UI Semibold\",\"color\":\"#242424\"},\"title\":{\"fontSize\":12,\"fontFace\":\"DIN\",\"color\":\"#242424\"},\"header\":{\"fontSize\":12,\"fontFace\":\"Segoe UI Semibold\",\"color\":\"#242424\"},\"label\":{\"fontSize\":10.5,\"fontFace\":\"Segoe UI\",\"color\":\"#242424\"}},\"visualStyles\":{\"*\":{\"*\":{\"*\":[{\"wordWrap\":true}],\"line\":[{\"transparency\":0}],\"outline\":[{\"transparency\":0}],\"plotArea\":[{\"transparency\":0}],\"categoryAxis\":[{\"showAxisTitle\":false,\"maxMarginFactor\":50,\"gridlineStyle\":\"solid\",\"gridlineColor\":{\"solid\":{\"color\":\"#F0F0F0\"}},\"concatenateLabels\":false,\"titleFontSize\":10.5,\"fontSize\":10.5,\"labelColor\":{\"solid\":{\"color\":\"foregroundNeutralSecondary\"}}}],\"valueAxis\":[{\"showAxisTitle\":false,\"maxMarginFactor\":50,\"gridlineStyle\":\"solid\",\"gridlineColor\":{\"solid\":{\"color\":\"#F0F0F0\"}},\"titleFontSize\":10.5,\"fontSize\":10.5,\"labelColor\":{\"solid\":{\"color\":\"foregroundNeutralSecondary\"}}}],\"y2Axis\":[{\"show\":true}],\"title\":[{\"show\":true,\"fontSize\":15,\"titleWrap\":true}],\"subTitle\":[{\"show\":true,\"fontSize\":12}],\"padding\":[{\"left\":16,\"top\":14,\"right\":16,\"bottom\":16}],\"lineStyles\":[{\"strokeWidth\":3}],\"wordWrap\":[{\"show\":true}],\"background\":[{\"show\":true,\"transparency\":0}],\"border\":[{\"show\":true,\"width\":1,\"radius\":8,\"color\":{\"solid\":{\"color\":\"#E6E6E6\"}}}],\"dropShadow\":[{\"show\":false,\"preset\":\"Custom\",\"angle\":90,\"shadowDistance\":1,\"shadowBlur\":3,\"shadowSpread\":0,\"transparency\":86}],\"spacing\":[{\"spaceAboveSubtitle\":2,\"spaceAboveDivider\":16,\"spaceAbovePlotArea\":16,\"verticalSpacing\":2,\"customizeSpacing\":true,\"spaceBelowSubTitle\":16}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false}],\"outspacePane\":[{\"backgroundColor\":{\"solid\":{\"color\":\"background\"}},\"transparency\":0,\"border\":true,\"borderColor\":{\"solid\":{\"color\":\"disabledText\"}}}],\"filterCard\":[{\"$id\":\"Applied\",\"transparency\":0,\"foregroundColor\":{\"solid\":{\"color\":\"foreground\"}},\"border\":true},{\"$id\":\"Available\",\"transparency\":0,\"foregroundColor\":{\"solid\":{\"color\":\"foreground\"}},\"border\":true}]}},\"scatterChart\":{\"*\":{\"bubbles\":[{\"bubbleSize\":-10,\"preventOverflow\":true,\"markerRangeType\":\"auto\"}],\"general\":[{\"responsive\":true}],\"fillPoint\":[{\"show\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false,\"showGradientLegend\":true}],\"categoryAxis\":[{\"showAxisTitle\":true}],\"valueAxis\":[{\"showAxisTitle\":true}]}},\"lineChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false}],\"categoryAxis\":[{\"gridlineShow\":false}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"forecast\":[{\"matchSeriesInterpolation\":true}],\"lineStyles\":[{\"lineChartType\":\"smooth\"}],\"seriesLabels\":[{\"enableBackground\":true,\"leaderLines\":true,\"seriesMatchColor\":true}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]},\"Straight line\":{\"lineStyles\":[{\"lineChartType\":\"linear\"}]},\"Data labels - straight line\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"lineChartType\":\"linear\",\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]}},\"map\":{\"*\":{\"bubbles\":[{\"bubbleSize\":-10,\"markerRangeType\":\"auto\"}]}},\"azureMap\":{\"*\":{\"bubbleLayer\":[{\"bubbleRadius\":8,\"minBubbleRadius\":8,\"maxRadius\":28,\"clusteredBubbleRadius\":16}],\"barChart\":[{\"barHeight\":3,\"thickness\":3}],\"mapControls\":[{\"showSelectionControl\":true}],\"commonDataOptions\":[{\"unselectedTransparency\":40}]}},\"pieChart\":{\"*\":{\"legend\":[{\"show\":true,\"position\":\"RightCenter\"}],\"labels\":[{\"labelStyle\":\"Data value, percent of total\"}],\"dataPoint\":[{\"borderShow\":true,\"borderColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":0,\"Percent\":0}}}}}}]}},\"donutChart\":{\"*\":{\"legend\":[{\"show\":true,\"position\":\"RightCenter\"}],\"labels\":[{\"labelStyle\":\"Data value, percent of total\"}],\"slices\":[{\"innerRadiusRatio\":80}],\"centerValue\":[{\"show\":true}],\"dataPoint\":[{\"borderShow\":true,\"borderColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":0,\"Percent\":0}}}}}}]}},\"tableEx\":{\"*\":{\"stylePreset\":[{\"name\":\"None\"}],\"grid\":[{\"rowPadding\":4,\"gridHorizontal\":false,\"outlineColor\":{\"solid\":{\"color\":\"foreground\"}}}],\"title\":[{\"show\":true}],\"subTitle\":[{\"show\":true}]},\"None\":{\"columnHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"values\":[{\"backColorSecondary\":{\"solid\":{\"color\":\"#FFFFFF00\"}},\"backColorPrimary\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}]},\"None sparse\":{\"columnHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"grid\":[{\"rowPadding\":0}],\"values\":[{\"backColorSecondary\":{\"solid\":{\"color\":\"#FFFFFF00\"}},\"backColorPrimary\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}]},\"None condensed\":{\"columnHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"grid\":[{\"rowPadding\":8}],\"values\":[{\"backColorSecondary\":{\"solid\":{\"color\":\"#FFFFFF00\"}},\"backColorPrimary\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}]},\"Minimal\":{\"values\":[{\"backColorSecondary\":{\"solid\":{\"color\":\"background\"}}}],\"grid\":[{\"gridHorizontal\":true,\"gridHorizontalColor\":{\"solid\":{\"color\":\"#E0E0E0\"}},\"gridHorizontalWeight\":1}]},\"Sparse\":{\"grid\":[{\"rowPadding\":8}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}}}]},\"Condensed\":{\"grid\":[{\"rowPadding\":0,\"gridHorizontal\":true,\"gridHorizontalColor\":{\"solid\":{\"color\":\"backgroundDark\"}},\"gridHorizontalWeight\":1}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}}}]}},\"pivotTable\":{\"*\":{\"stylePreset\":[{\"name\":\"None\"}],\"grid\":[{\"rowPadding\":4,\"gridHorizontal\":false,\"gridHorizontalColor\":{\"solid\":{\"color\":\"#F0F0F0\"}},\"outlineColor\":{\"solid\":{\"color\":\"foreground\"}}}],\"title\":[{\"show\":true}],\"subTitle\":[{\"show\":true}],\"rowHeaders\":[{\"showExpandCollapseButtons\":true,\"legacyStyleDisabled\":true}]},\"None\":{\"columnHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"rowHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"values\":[{\"backColorSecondary\":{\"solid\":{\"color\":\"#FFFFFF00\"}},\"backColorPrimary\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"rowTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"columnTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"subTotals\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}]},\"None sparse\":{\"grid\":[{\"rowPadding\":8}],\"columnHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"rowHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"values\":[{\"backColorSecondary\":{\"solid\":{\"color\":\"#FFFFFF00\"}},\"backColorPrimary\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"rowTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"columnTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"subTotals\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}]},\"None condensed\":{\"grid\":[{\"rowPadding\":0}],\"columnHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"rowHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"values\":[{\"backColorSecondary\":{\"solid\":{\"color\":\"#FFFFFF00\"}},\"backColorPrimary\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"rowTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"columnTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}],\"subTotals\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"#FFFFFF00\"}}}]},\"Minimal\":{\"values\":[{\"backColorSecondary\":{\"solid\":{\"color\":\"background\"}}}],\"grid\":[{\"gridHorizontal\":true,\"gridHorizontalColor\":{\"solid\":{\"color\":\"#E0E0E0\"}},\"gridHorizontalWeight\":1}]},\"Sparse\":{\"values\":[{\"bandedRowHeaders\":false,\"backColorPrimary\":{\"solid\":{\"color\":\"background\"}},\"backColorSecondary\":{\"solid\":{\"color\":\"background\"}}}],\"grid\":[{\"rowPadding\":8}],\"rowHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}},\"backColor\":{\"solid\":{\"color\":\"foreground\"}},\"fontColorPrimary\":{\"solid\":{\"color\":\"background\"}},\"fontColorSecondary\":{\"solid\":{\"color\":\"background\"}},\"backColorPrimary\":{\"solid\":{\"color\":\"foreground\"}},\"backColorSecondary\":{\"solid\":{\"color\":\"foreground\"}}}],\"columnTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}}}],\"rowTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}}}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}}}],\"subTotals\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"background\"}}}]},\"Condensed\":{\"values\":[{\"bandedRowHeaders\":false}],\"grid\":[{\"rowPadding\":0,\"gridHorizontal\":true,\"gridHorizontalColor\":{\"solid\":{\"color\":\"backgroundDark\"}},\"gridHorizontalWeight\":1}],\"rowHeaders\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}},\"backColor\":{\"solid\":{\"color\":\"foreground\"}},\"fontColorPrimary\":{\"solid\":{\"color\":\"background\"}},\"fontColorSecondary\":{\"solid\":{\"color\":\"background\"}},\"backColorPrimary\":{\"solid\":{\"color\":\"foreground\"}},\"backColorSecondary\":{\"solid\":{\"color\":\"foreground\"}}}],\"columnTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}}}],\"rowTotal\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}}}],\"total\":[{\"fontColor\":{\"solid\":{\"color\":\"background\"}}}],\"subTotals\":[{\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"backColor\":{\"solid\":{\"color\":\"background\"}}}]}},\"multiRowCard\":{\"*\":{\"card\":[{\"outlineWeight\":2,\"barShow\":true,\"barWeight\":2}]}},\"kpi\":{\"*\":{\"trendline\":[{\"transparency\":20}]}},\"cardVisual\":{\"*\":{\"layout\":[{\"$id\":\"default\",\"cellPadding\":0,\"maxTiles\":3,\"paddingIndividual\":false,\"paddingUniform\":0,\"backgroundShow\":false}],\"overflow\":[{\"type\":1}],\"image\":[{\"$id\":\"default\",\"position\":\"Left\",\"imageAreaSize\":20,\"padding\":12,\"rectangleRoundedCurve\":4,\"fit\":\"Normal\",\"fixedSize\":false}],\"referenceLabel\":[{\"$id\":\"default\",\"paddingUniform\":0,\"rectangleRoundedCurveCustomStyle\":true,\"rectangleRoundedCurveLeftBottom\":4,\"rectangleRoundedCurveRightBottom\":4,\"backgroundShow\":false,\"backgroundColor\":{\"solid\":{\"color\":\"secondaryBackground\"}}}],\"referenceLabelDetail\":[{\"$id\":\"default\",\"detailFontFamily\":\"'Segoe UI', wf_segoe-ui_normal, helvetica, arial, sans-serif\",\"detailFontSize\":10.5,\"detailFontColor\":{\"solid\":{\"color\":\"foregroundNeutralSecondary\"}},\"enableBackground\":true,\"detailBackgroundColor\":{\"solid\":{\"color\":\"#EBEBEB\"}}}],\"referenceLabelTitle\":[{\"$id\":\"default\",\"titleFontSize\":10.5,\"titleFontColor\":{\"solid\":{\"color\":\"foregroundNeutralSecondary\"}}}],\"referenceLabelValue\":[{\"$id\":\"default\",\"valueFontFamily\":\"'Segoe UI Semibold', wf_segoe-ui_semibold, helvetica, arial, sans-serif\",\"valueFontSize\":10.5,\"valueFontColor\":{\"solid\":{\"color\":\"foreground\"}}}],\"value\":[{\"$id\":\"default\",\"textClass\":\"callout\"}],\"label\":[{\"$id\":\"default\",\"position\":\"aboveValue\",\"fontSize\":12,\"textClass\":\"label\",\"fontColor\":{\"solid\":{\"color\":\"foregroundNeutralSecondary\"}}}],\"spacing\":[{\"$id\":\"default\",\"verticalSpacing\":2}],\"outline\":[{\"$id\":\"default\",\"show\":true,\"lineColor\":{\"solid\":{\"color\":\"#E6E6E6\"}},\"transparency\":0}],\"divider\":[{\"$id\":\"default\",\"dividerColor\":{\"solid\":{\"color\":\"#E0E0E0\"}}}],\"shapeCustomRectangle\":[{\"$id\":\"default\",\"tileShape\":\"rectangleRoundedByPixel\",\"rectangleRoundedCurve\":8,\"rectangleRoundedCurveCustomStyle\":false}],\"fillCustom\":[{\"$id\":\"default\",\"transparency\":0}],\"shadowCustom\":[{\"$id\":\"default\",\"show\":false,\"shadowPositionPreset\":\"custom\",\"angle\":90,\"shadowDistance\":1,\"shadowBlur\":3,\"shadowSpread\":0,\"transparency\":86}],\"borderCustom\":[{\"$id\":\"default\",\"show\":true,\"borderWeight\":1,\"borderColor\":\"#E6E6E6\"}],\"smallMultiplesOuterShape\":[{\"$id\":\"default\",\"rectangleRoundedCurveCustomStyle\":false,\"rectangleRoundedCurve\":4}],\"smallMultiplesHeader\":[{\"$id\":\"default\",\"backgroundShow\":false,\"fontSize\":12,\"paddingIndividual\":true,\"topMargin\":0,\"bottomMargin\":0,\"leftMargin\":12,\"rightMargin\":0}],\"smallMultiplesLayout\":[{\"style\":\"Cards\",\"cellPadding\":16,\"headerPosition\":\"Left\",\"titleOrientation\":0}],\"smallMultiplesGrid\":[{}],\"smallMultiplesBorder\":[{\"$id\":\"default\",\"gridlineShow\":false}],\"smallMultiplesOverFlow\":[{\"overFlowStyle\":1}],\"padding\":[{\"$id\":\"default\",\"paddingUniform\":16,\"paddingIndividual\":true,\"topMargin\":14,\"rightMargin\":16,\"bottomMargin\":16,\"leftMargin\":16},{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"title\":[{\"show\":true}],\"subTitle\":[{\"show\":true}],\"background\":[{\"show\":false}],\"dropShadow\":[{\"show\":false}],\"border\":[{\"show\":false}]}},\"advancedSlicerVisual\":{\"*\":{\"visualHeader\":[{\"show\":false}],\"title\":[{\"show\":true,\"fontSize\":12}],\"subTitle\":[{\"show\":false}],\"spacing\":[{\"spaceBelowTitle\":10,\"customizeSpacing\":true,\"verticalSpacing\":2},{\"$id\":\"default\",\"verticalSpacing\":0}],\"padding\":[{\"left\":0,\"top\":0,\"bottom\":0,\"right\":0},{\"$id\":\"default\",\"paddingSelection\":\"Custom\",\"leftMargin\":12,\"topMargin\":6,\"bottomMargin\":8,\"rightMargin\":12}],\"border\":[{\"show\":false}],\"dropShadow\":[{\"show\":false}],\"background\":[{\"show\":false}],\"fillCustom\":[{\"$id\":\"default\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":0,\"Percent\":0}}}}}},{\"$id\":\"interaction:hover\",\"fillColor\":{\"solid\":{\"color\":\"secondaryBackground\"}}},{\"$id\":\"interaction:press\",\"fillColor\":{\"solid\":{\"color\":\"#E0E0E0\"}}},{\"$id\":\"selection:selected\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.4}}}}}}],\"outline\":[{\"$id\":\"default\",\"lineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}},{\"$id\":\"interaction:hover\",\"lineColor\":{\"solid\":{\"color\":\"backgroundNeutral\"}}},{\"$id\":\"interaction:press\",\"lineColor\":{\"solid\":{\"color\":\"disabledText\"}}},{\"$id\":\"selection:selected\",\"show\":false}],\"shadowCustom\":[{\"$id\":\"default\",\"show\":false,\"shadowPositionPreset\":\"custom\"}],\"value\":[{\"$id\":\"default\",\"fontSize\":10.5,\"horizontalAlignment\":\"center\",\"fontColor\":{\"solid\":{\"color\":\"foreground\"}}}],\"label\":[{\"$id\":\"default\",\"fontSize\":8,\"fontColor\":{\"solid\":{\"color\":\"foregroundNeutralSecondary\"}}},{\"$id\":\"selection:selected\",\"fontColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":0,\"Percent\":0}}}}}}],\"layout\":[{\"cellPadding\":8,\"maxTiles\":3}],\"shapeCustomRectangle\":[{\"$id\":\"default\",\"tileShape\":\"rectangleRoundedByPixel\",\"rectangleRoundedCurve\":4}],\"selectionIcon\":[{\"$id\":\"default\",\"size\":12}]},\"Tab\":{\"title\":[{\"show\":false}],\"fillCustom\":[{\"$id\":\"default\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":0,\"Percent\":0}}}}}},{\"$id\":\"interaction:hover\",\"fillColor\":{\"solid\":{\"color\":\"secondaryBackground\"}},\"transparency\":0},{\"$id\":\"interaction:press\",\"fillColor\":{\"solid\":{\"color\":\"#E0E0E0\"}}},{\"$id\":\"selection:selected\",\"fillColor\":{\"solid\":{\"color\":\"accent\"}},\"show\":false},{\"$id\":\"interaction:rest\",\"show\":false,\"transparency\":0},{\"$id\":\"selection:selected-interaction:rest\",\"transparency\":100}],\"outline\":[{\"$id\":\"default\",\"lineColor\":{\"solid\":{\"color\":\"shapeStroke\"}},\"show\":false},{\"$id\":\"interaction:rest\",\"show\":false}],\"value\":[{\"$id\":\"default\",\"fontSize\":10.5,\"horizontalAlignment\":\"center\"},{\"$id\":\"selection:selected\",\"fontColor\":{\"solid\":{\"color\":\"foreground\"}}}],\"label\":[{\"$id\":\"selection:selected\",\"fontColor\":{\"solid\":{\"color\":\"foreground\"}}}],\"layout\":[{\"orientation\":2,\"maxTiles\":6,\"autoGrid\":true}],\"overFlow\":[{\"overFlowDirection\":1,\"overFlowStyle\":0}],\"accentBar\":[{\"$id\":\"default\",\"show\":true,\"position\":\"Bottom\",\"width\":2},{\"$id\":\"interaction:rest\",\"show\":false},{\"$id\":\"interaction:hover\",\"color\":{\"solid\":{\"color\":\"backgroundNeutral\"}}},{\"$id\":\"interaction:press\",\"color\":{\"solid\":{\"color\":\"disabledText\"}}},{\"$id\":\"selection:selected\",\"color\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.4}}}}}},{\"$id\":\"selection:selected-interaction:rest\",\"show\":true}]}},\"listSlicer\":{\"*\":{\"layout\":[{\"showFixedSize\":true}]}},\"slicer\":{\"*\":{\"general\":[{\"responsive\":true,\"outlineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"dropdown\":[{\"borderColor\":{\"solid\":{\"color\":\"backgroundLight\"}},\"accentBarShow\":true,\"borderRadius\":4}],\"date\":[{\"hideDatePickerButton\":false}],\"slider\":[{\"color\":{\"solid\":{\"color\":\"foreground\"}}}],\"items\":[{\"padding\":8,\"accessibilityContrastProperties\":true}],\"title\":[{\"show\":false}],\"background\":[{\"show\":false}],\"border\":[{\"show\":false}],\"dropShadow\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}]}},\"textSlicer\":{\"*\":{\"inputText\":[{\"backShow\":true,\"backColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":0}}}}},\"backTransparency\":85,\"pillCornerRadius\":4,\"dismissSize\":10,\"dismissColor\":{\"solid\":{\"color\":\"foreground\"}},\"paddingTop\":2,\"paddingBottom\":4,\"paddingLeft\":6,\"paddingRight\":6,\"borderShow\":false,\"borderColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":0}}}}},\"borderWidth\":1}],\"filterOperator\":[{\"backShow\":false}]}},\"waterfallChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"categoryAxis\":[{\"innerPadding\":50}]}},\"columnChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false,\"showGradientLegend\":true}],\"categoryAxis\":[{\"gridlineShow\":false,\"innerPadding\":50}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"layout\":[{\"stackedGapSize\":2}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}]}},\"clusteredColumnChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false,\"showGradientLegend\":true}],\"categoryAxis\":[{\"innerPadding\":50}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"layout\":[{\"clusteredGapSize\":10}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}]}},\"hundredPercentStackedColumnChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false,\"showGradientLegend\":true}],\"categoryAxis\":[{\"innerPadding\":50}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"layout\":[{\"stackedGapSize\":2}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}]}},\"barChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false,\"showGradientLegend\":true}],\"categoryAxis\":[{\"gridlineShow\":false,\"innerPadding\":50}],\"smallMultiplesLayout\":[{\"columnCount\":4,\"rowCount\":1,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"layout\":[{\"stackedGapSize\":2}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}]}},\"clusteredBarChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false,\"showGradientLegend\":true}],\"categoryAxis\":[{\"innerPadding\":50}],\"smallMultiplesLayout\":[{\"columnCount\":4,\"rowCount\":1,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"layout\":[{\"clusteredGapSize\":10}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}]}},\"hundredPercentStackedBarChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false,\"showGradientLegend\":true}],\"categoryAxis\":[{\"innerPadding\":50}],\"smallMultiplesLayout\":[{\"columnCount\":4,\"rowCount\":1,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"layout\":[{\"stackedGapSize\":2}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}]}},\"areaChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false}],\"categoryAxis\":[{\"gridlineShow\":false}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"lineStyles\":[{\"lineChartType\":\"smooth\"}],\"seriesLabels\":[{\"enableBackground\":true,\"leaderLines\":true,\"seriesMatchColor\":true}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]},\"Straight line\":{\"lineStyles\":[{\"lineChartType\":\"linear\"}]},\"Data labels - straight line\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"lineChartType\":\"linear\",\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]}},\"stackedAreaChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"lineStyles\":[{\"lineChartType\":\"smooth\"}],\"seriesLabels\":[{\"enableBackground\":true,\"leaderLines\":true,\"seriesMatchColor\":true}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]},\"Straight line\":{\"lineStyles\":[{\"lineChartType\":\"linear\"}]},\"Data labels - straight line\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"lineChartType\":\"linear\",\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]}},\"lineClusteredColumnComboChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false}],\"categoryAxis\":[{\"innerPadding\":50}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"lineStyles\":[{\"lineChartType\":\"smooth\"}],\"seriesLabels\":[{\"backgroundTransparency\":0.9,\"enableBackground\":true,\"leaderLines\":true,\"seriesMatchColor\":true}],\"layout\":[{\"clusteredGapSize\":10}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"secShow\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]},\"Straight line\":{\"lineStyles\":[{\"lineChartType\":\"linear\"}]},\"Data labels - straight line\":{\"valueAxis\":[{\"show\":false,\"secShow\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"lineChartType\":\"linear\",\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]}},\"lineStackedColumnComboChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false}],\"categoryAxis\":[{\"innerPadding\":50}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"lineStyles\":[{\"lineChartType\":\"smooth\"}],\"seriesLabels\":[{\"backgroundTransparency\":0.9,\"enableBackground\":true,\"leaderLines\":true,\"seriesMatchColor\":true}],\"layout\":[{\"stackedGapSize\":2}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"secShow\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]},\"Straight line\":{\"lineStyles\":[{\"lineChartType\":\"linear\"}]},\"Data labels - straight line\":{\"valueAxis\":[{\"show\":false,\"secShow\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"lineChartType\":\"linear\",\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]}},\"ribbonChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false}],\"categoryAxis\":[{\"gridlineShow\":false}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"valueAxis\":[{\"show\":true}],\"layout\":[{\"stackedGapSize\":2}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}]}},\"hundredPercentStackedAreaChart\":{\"*\":{\"general\":[{\"responsive\":true}],\"legend\":[{\"show\":true,\"position\":\"Bottom\",\"showTitle\":false}],\"smallMultiplesLayout\":[{\"columnCount\":1,\"rowCount\":4,\"backgroundTransparency\":0,\"gridLineType\":\"inner\",\"gridLineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}}],\"subheader\":[{\"fontSize\":10.5}],\"lineStyles\":[{\"lineChartType\":\"smooth\"}],\"seriesLabels\":[{\"enableBackground\":true,\"leaderLines\":true,\"seriesMatchColor\":true}]},\"Data labels\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]},\"Straight line\":{\"lineStyles\":[{\"lineChartType\":\"linear\"}]},\"Data labels - straight line\":{\"valueAxis\":[{\"show\":false,\"gridlineShow\":false}],\"labels\":[{\"show\":true,\"labelOverflow\":true}],\"lineStyles\":[{\"lineChartType\":\"linear\",\"showMarker\":true,\"showMarkerByDefault\":true,\"markerShape\":\"circle\",\"markerSize\":6}]}},\"group\":{\"*\":{\"background\":[{\"show\":false}]}},\"basicShape\":{\"*\":{\"background\":[{\"show\":false}],\"general\":[{\"keepLayerOrder\":true}],\"visualHeader\":[{\"show\":false}]}},\"shape\":{\"*\":{\"background\":[{\"show\":false}],\"general\":[{\"keepLayerOrder\":true}],\"visualHeader\":[{\"show\":false}],\"title\":[{\"show\":false}],\"subTitle\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"border\":[{\"show\":false}]}},\"image\":{\"*\":{\"background\":[{\"show\":false}],\"general\":[{\"keepLayerOrder\":true}],\"visualHeader\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"title\":[{\"show\":false}],\"subTitle\":[{\"show\":false}],\"border\":[{\"show\":false}]}},\"actionButton\":{\"*\":{\"background\":[{\"show\":false}],\"title\":[{\"show\":false}],\"dropShadow\":[{\"show\":false}],\"border\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"visualHeader\":[{\"show\":false}],\"text\":[{\"$id\":\"default\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"background\"}},\"alignment\":\"center\",\"leftMargin\":12,\"rightMargin\":12,\"topMargin\":6,\"bottomMargin\":8},{\"$id\":\"selected\",\"fontSize\":10.5,\"alignment\":\"center\"},{\"$id\":\"disabled\",\"fontColor\":{\"solid\":{\"color\":\"foregroundNeutralTertiary\"}}}],\"shape\":[{\"$id\":\"default\",\"roundEdge\":4}],\"outline\":[{\"show\":false},{\"$id\":\"default\",\"lineColor\":{\"solid\":{\"color\":\"shapeStroke\"}},\"weight\":1},{\"$id\":\"hover\",\"lineColor\":{\"solid\":{\"color\":\"backgroundNeutral\"}},\"weight\":1},{\"$id\":\"selected\",\"lineColor\":{\"solid\":{\"color\":\"disabledText\"}},\"weight\":1}],\"fill\":[{\"show\":true},{\"$id\":\"default\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.2}}}}},\"transparency\":0},{\"$id\":\"hover\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.4}}}}},\"transparency\":0},{\"$id\":\"selected\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.6}}}}},\"transparency\":0},{\"$id\":\"disabled\",\"fillColor\":{\"solid\":{\"color\":\"#F0F0F0\"}},\"transparency\":0}],\"icon\":[{\"$id\":\"default\",\"iconSize\":20,\"horizontalAlignment\":\"center\",\"verticalAlignment\":\"middle\",\"lineWeight\":2,\"lineColor\":{\"solid\":{\"color\":\"background\"}}},{\"$id\":\"disabled\",\"lineColor\":{\"solid\":{\"color\":\"foregroundNeutralTertiary\"}}}]},\"Outline\":{\"text\":[{\"$id\":\"default\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"alignment\":\"center\",\"leftMargin\":12,\"rightMargin\":12,\"topMargin\":6,\"bottomMargin\":8},{\"$id\":\"selected\",\"fontSize\":10.5,\"alignment\":\"center\"},{\"$id\":\"disabled\",\"fontColor\":{\"solid\":{\"color\":\"foregroundNeutralTertiary\"}}}],\"shape\":[{\"$id\":\"default\",\"roundEdge\":4}],\"outline\":[{\"show\":true},{\"$id\":\"default\",\"lineColor\":{\"solid\":{\"color\":\"shapeStroke\"}},\"weight\":1},{\"$id\":\"hover\",\"lineColor\":{\"solid\":{\"color\":\"backgroundNeutral\"}},\"weight\":1},{\"$id\":\"selected\",\"lineColor\":{\"solid\":{\"color\":\"disabledText\"}},\"weight\":1},{\"$id\":\"disabled\",\"lineColor\":{\"solid\":{\"color\":\"#E0E0E0\"}},\"weight\":1}],\"fill\":[{\"show\":true},{\"$id\":\"default\",\"fillColor\":{\"solid\":{\"color\":\"background\"}},\"transparency\":0},{\"$id\":\"hover\",\"fillColor\":{\"solid\":{\"color\":\"secondaryBackground\"}},\"transparency\":0},{\"$id\":\"selected\",\"fillColor\":{\"solid\":{\"color\":\"#E0E0E0\"}},\"transparency\":0},{\"$id\":\"disabled\",\"fillColor\":{\"solid\":{\"color\":\"#F0F0F0\"}},\"transparency\":0}],\"icon\":[{\"$id\":\"default\",\"iconSize\":20,\"horizontalAlignment\":\"center\",\"verticalAlignment\":\"middle\",\"lineWeight\":2,\"lineColor\":{\"solid\":{\"color\":\"foreground\"}}},{\"$id\":\"disabled\",\"lineColor\":{\"solid\":{\"color\":\"foregroundNeutralTertiary\"}}}]},\"Transparent\":{\"text\":[{\"$id\":\"default\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"alignment\":\"center\",\"leftMargin\":12,\"rightMargin\":12,\"topMargin\":6,\"bottomMargin\":8},{\"$id\":\"hover\",\"fontColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.2}}}}}},{\"$id\":\"selected\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.4}}}}},\"alignment\":\"center\"}],\"shape\":[{\"$id\":\"default\",\"roundEdge\":4}],\"outline\":[{\"show\":false},{\"$id\":\"default\",\"lineColor\":{\"solid\":{\"color\":\"shapeStroke\"}},\"weight\":1},{\"$id\":\"hover\",\"lineColor\":{\"solid\":{\"color\":\"backgroundNeutral\"}},\"weight\":1},{\"$id\":\"selected\",\"lineColor\":{\"solid\":{\"color\":\"disabledText\"}},\"weight\":1}],\"fill\":[{\"show\":false}],\"icon\":[{\"$id\":\"default\",\"iconSize\":20,\"horizontalAlignment\":\"center\",\"verticalAlignment\":\"middle\",\"lineWeight\":2,\"lineColor\":{\"solid\":{\"color\":\"foreground\"}}},{\"$id\":\"hover\",\"lineColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.2}}}}}},{\"$id\":\"selected\",\"lineColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.4}}}}}}]},\"Icon & Text\":{\"text\":[{\"horizontalAlignment\":\"left\"},{\"$id\":\"default\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"background\"}},\"horizontalAlignment\":\"left\",\"leftMargin\":38,\"rightMargin\":12,\"topMargin\":6,\"bottomMargin\":8},{\"$id\":\"selected\",\"fontSize\":10.5,\"horizontalAlignment\":\"left\"},{\"$id\":\"disabled\",\"fontColor\":{\"solid\":{\"color\":\"foregroundNeutralTertiary\"}}}],\"shape\":[{\"$id\":\"default\",\"roundEdge\":4}],\"outline\":[{\"show\":false},{\"$id\":\"default\",\"lineColor\":{\"solid\":{\"color\":\"shapeStroke\"}},\"weight\":1},{\"$id\":\"hover\",\"lineColor\":{\"solid\":{\"color\":\"backgroundNeutral\"}},\"weight\":1},{\"$id\":\"selected\",\"lineColor\":{\"solid\":{\"color\":\"disabledText\"}},\"weight\":1}],\"fill\":[{\"show\":true},{\"$id\":\"default\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.2}}}}},\"transparency\":0},{\"$id\":\"hover\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.4}}}}},\"transparency\":0},{\"$id\":\"selected\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.6}}}}},\"transparency\":0},{\"$id\":\"disabled\",\"fillColor\":{\"solid\":{\"color\":\"#F0F0F0\"}},\"transparency\":0}],\"icon\":[{\"show\":true},{\"$id\":\"default\",\"iconSize\":20,\"horizontalAlignment\":\"left\",\"leftMargin\":12,\"topMargin\":6,\"bottomMargin\":8,\"lineWeight\":2,\"lineColor\":{\"solid\":{\"color\":\"background\"}}},{\"$id\":\"disabled\",\"lineColor\":{\"solid\":{\"color\":\"foregroundNeutralTertiary\"}}}]}},\"pageNavigator\":{\"*\":{\"background\":[{\"show\":false}],\"visualHeader\":[{\"show\":false}],\"title\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"border\":[{\"show\":false}],\"dropShadow\":[{\"show\":false}],\"text\":[{\"$id\":\"default\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"leftMargin\":12,\"rightMargin\":12,\"topMargin\":6,\"bottomMargin\":8},{\"$id\":\"selected\",\"fontSize\":10.5,\"leftMargin\":12,\"rightMargin\":12,\"topMargin\":6,\"bottomMargin\":8}],\"shape\":[{\"$id\":\"default\",\"tileShape\":\"rectangle\",\"roundEdge\":4}],\"outline\":[{\"$id\":\"default\",\"lineColor\":{\"solid\":{\"color\":\"shapeStroke\"}}},{\"$id\":\"hover\",\"lineColor\":{\"solid\":{\"color\":\"backgroundNeutral\"}}},{\"$id\":\"press\",\"lineColor\":{\"solid\":{\"color\":\"disabledText\"}}},{\"$id\":\"selected\",\"transparency\":100}],\"fill\":[{\"$id\":\"hover\",\"fillColor\":{\"solid\":{\"color\":\"secondaryBackground\"}}},{\"$id\":\"press\",\"fillColor\":{\"solid\":{\"color\":\"#E0E0E0\"}}},{\"$id\":\"selected\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.4}}}}}}],\"layout\":[{\"orientation\":2,\"cellPadding\":4}]},\"Tab\":{\"background\":[{\"show\":false}],\"visualHeader\":[{\"show\":false}],\"title\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"border\":[{\"show\":false}],\"dropShadow\":[{\"show\":false}],\"text\":[{\"$id\":\"default\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"leftMargin\":6,\"rightMargin\":6,\"topMargin\":6,\"bottomMargin\":8},{\"$id\":\"hover\",\"fontColor\":{\"solid\":{\"color\":\"foreground\"}}},{\"$id\":\"press\",\"fontColor\":{\"solid\":{\"color\":\"foreground\"}}},{\"$id\":\"selected\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"leftMargin\":6,\"rightMargin\":6,\"topMargin\":6,\"bottomMargin\":8}],\"shape\":[{\"$id\":\"default\",\"tileShape\":\"rectangle\",\"roundEdge\":4}],\"outline\":[{\"show\":false}],\"fill\":[{\"show\":true},{\"$id\":\"default\",\"transparency\":100},{\"$id\":\"hover\",\"fillColor\":{\"solid\":{\"color\":\"secondaryBackground\"}},\"transparency\":0},{\"$id\":\"press\",\"fillColor\":{\"solid\":{\"color\":\"#E0E0E0\"}},\"transparency\":0},{\"$id\":\"selected\",\"transparency\":100}],\"accentBar\":[{\"show\":false},{\"$id\":\"hover\",\"show\":true,\"position\":\"Bottom\",\"weight\":2,\"color\":{\"solid\":{\"color\":\"backgroundNeutral\"}}},{\"$id\":\"press\",\"show\":true,\"position\":\"Bottom\",\"weight\":2,\"color\":{\"solid\":{\"color\":\"disabledText\"}}},{\"$id\":\"selected\",\"show\":true,\"position\":\"Bottom\",\"weight\":2,\"color\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.2}}}}}}],\"layout\":[{\"orientation\":2,\"cellPadding\":4}]}},\"bookmarkNavigator\":{\"*\":{\"background\":[{\"show\":false}],\"visualHeader\":[{\"show\":false}],\"title\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"border\":[{\"show\":false}],\"dropShadow\":[{\"show\":false}],\"text\":[{\"$id\":\"default\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"leftMargin\":12,\"rightMargin\":12,\"topMargin\":6,\"bottomMargin\":8},{\"$id\":\"selected\",\"fontSize\":10.5,\"leftMargin\":12,\"rightMargin\":12,\"topMargin\":6,\"bottomMargin\":8}],\"shape\":[{\"$id\":\"default\",\"tileShape\":\"rectangle\",\"roundEdge\":4}],\"outline\":[{\"$id\":\"default\",\"lineColor\":{\"solid\":{\"color\":\"shapeStroke\"}},\"weight\":1},{\"$id\":\"hover\",\"lineColor\":{\"solid\":{\"color\":\"backgroundNeutral\"}},\"weight\":1},{\"$id\":\"press\",\"lineColor\":{\"solid\":{\"color\":\"disabledText\"}},\"weight\":1},{\"$id\":\"selected\",\"transparency\":100}],\"fill\":[{\"$id\":\"hover\",\"fillColor\":{\"solid\":{\"color\":\"secondaryBackground\"}}},{\"$id\":\"press\",\"fillColor\":{\"solid\":{\"color\":\"#E0E0E0\"}}},{\"$id\":\"selected\",\"fillColor\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.4}}}}}}],\"layout\":[{\"orientation\":2,\"cellPadding\":4}]},\"Tab\":{\"background\":[{\"show\":false}],\"visualHeader\":[{\"show\":false}],\"title\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"border\":[{\"show\":false}],\"dropShadow\":[{\"show\":false}],\"text\":[{\"$id\":\"default\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"leftMargin\":6,\"rightMargin\":6,\"topMargin\":6,\"bottomMargin\":8},{\"$id\":\"hover\",\"fontColor\":{\"solid\":{\"color\":\"foreground\"}}},{\"$id\":\"press\",\"fontColor\":{\"solid\":{\"color\":\"foreground\"}}},{\"$id\":\"selected\",\"fontSize\":10.5,\"fontColor\":{\"solid\":{\"color\":\"foreground\"}},\"leftMargin\":6,\"rightMargin\":6,\"topMargin\":6,\"bottomMargin\":8}],\"shape\":[{\"$id\":\"default\",\"tileShape\":\"rectangle\",\"roundEdge\":4}],\"outline\":[{\"show\":false}],\"fill\":[{\"show\":true},{\"$id\":\"default\",\"transparency\":100},{\"$id\":\"hover\",\"fillColor\":{\"solid\":{\"color\":\"secondaryBackground\"}},\"transparency\":0},{\"$id\":\"press\",\"fillColor\":{\"solid\":{\"color\":\"#E0E0E0\"}},\"transparency\":0},{\"$id\":\"selected\",\"transparency\":100}],\"accentBar\":[{\"show\":false},{\"$id\":\"hover\",\"show\":true,\"position\":\"Bottom\",\"weight\":2,\"color\":{\"solid\":{\"color\":\"backgroundNeutral\"}}},{\"$id\":\"press\",\"show\":true,\"position\":\"Bottom\",\"weight\":2,\"color\":{\"solid\":{\"color\":\"disabledText\"}}},{\"$id\":\"selected\",\"show\":true,\"position\":\"Bottom\",\"weight\":2,\"color\":{\"solid\":{\"color\":{\"expr\":{\"ThemeDataColor\":{\"ColorId\":2,\"Percent\":-0.2}}}}}}],\"layout\":[{\"orientation\":2,\"cellPadding\":4}]}},\"textbox\":{\"*\":{\"background\":[{\"show\":false}],\"general\":[{\"keepLayerOrder\":true}],\"visualHeader\":[{\"show\":false}],\"title\":[{\"show\":false}],\"subTitle\":[{\"show\":false}],\"padding\":[{\"left\":0,\"top\":0,\"right\":0,\"bottom\":0}],\"border\":[{\"show\":false}]}},\"page\":{\"*\":{\"pageSize\":[{\"pageSizeTypes\":\"Custom\",\"pageSizeWidth\":1920,\"pageSizeHeight\":1080}],\"displayArea\":[{\"verticalAlignment\":\"Middle\"}],\"outspace\":[{\"color\":{\"solid\":{\"color\":\"#E6E6E6\"}}}],\"background\":[{\"color\":{\"solid\":{\"color\":\"#FAFAFA\"}},\"transparency\":14}]}}}}";

const src = $('Lire et profiler l\'Excel').first().json;
const tables = src.tables, relations = src.relations;
const T = Object.fromEntries(tables.map(t => [t.name, t]));
const colOf = (t, c) => T[t] && T[t].columns.find(x => x.name === c);
const distinct = (t, c) => { const i = T[t].columns.findIndex(x => x.name === c); return new Set(T[t].rows.map(r => r[i]).filter(v => v !== null)).size; };

// --- 1. Réponse de Gemini ---
const parts = ($input.first().json.candidates?.[0]?.content?.parts) || [];
let txt = parts.filter(p => p.text && !p.thought).map(p => p.text).join('').trim().replace(/^```(json)?/i, '').replace(/```$/, '').trim();
let plan;
try { plan = JSON.parse(txt); } catch (e) { plan = { resume: txt || 'Analyse indisponible' }; }
const notes = []; // ce qui a été écarté, affiché dans la page Analyse

// --- 2. Valider les mesures DAX ---
const FUNCS = new Set(['SUM', 'AVERAGE', 'MIN', 'MAX', 'COUNT', 'COUNTROWS', 'DISTINCTCOUNT', 'DIVIDE', 'CALCULATE', 'FILTER', 'ALL', 'ALLSELECTED', 'SUMX', 'AVERAGEX', 'MAXX', 'MINX', 'IF', 'AND', 'OR', 'NOT', 'ABS', 'ROUND', 'RELATED', 'BLANK', 'SELECTEDVALUE', 'TRUE', 'FALSE']);
const FMT = { pct: '0.0%', nombre: '#,0.00', entier: '#,0', euro: '#,0 €' };
const cleanMeasureName = s => String(s || '').replace(/[^\p{L}\p{N} _-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
const measures = [];
const mByName = {};
for (const m of (plan.mesures || [])) {
  const name = cleanMeasureName(m.nom);
  const home = T[m.table] ? m.table : null;
  let dax = String(m.dax || '').replace(/[\r\n\t]+/g, ' ').trim();
  const reason = (() => {
    if (!name || !home || !dax) return 'incomplète';
    if (mByName[name.toLowerCase()] || T[home].columns.some(c => c.name.toLowerCase() === name.toLowerCase())) return 'nom déjà utilisé';
    if (/\bVAR\b|\bRETURN\b/i.test(dax)) return 'variables non autorisées';
    const noStr = dax.replace(/"(?:[^"]|"")*"/g, '""');
    let depth = 0; for (const ch of noStr) { if (ch === '(') depth++; if (ch === ')') depth--; if (depth < 0) return 'parenthèses'; }
    if (depth !== 0) return 'parenthèses';
    for (const f of noStr.matchAll(/([A-Za-z_][A-Za-z0-9_.]*)\s*\(/g)) if (!FUNCS.has(f[1].toUpperCase())) return 'fonction non autorisée : ' + f[1];
    for (const r of noStr.matchAll(/(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_]*))?\[([^\]]+)\]/g)) {
      const t = r[1] || r[2], c = r[3];
      if (t) { if (!T[t]) return 'table inconnue : ' + t; if (!colOf(t, c) && !mByName[c.toLowerCase()]) return 'colonne inconnue : ' + t + '[' + c + ']'; }
      else if (!mByName[c.toLowerCase()] && !tables.some(tb => colOf(tb.name, c))) return 'référence inconnue : [' + c + ']';
    }
    for (const id of noStr.replace(/\[[^\]]*\]/g, '').matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\b(?!\s*\()/g)) {
      const w = id[1];
      if (!T[w] && !FUNCS.has(w.toUpperCase()) && !/^\d/.test(w)) return 'mot inconnu : ' + w;
    }
    return null;
  })();
  if (reason) { notes.push(`Indicateur « ${m.nom || '?'} » écarté (${reason}).`); continue; }
  // Références de mesures avec le nom nettoyé
  dax = dax.replace(/(^|[^A-Za-z0-9_'\]])\[([^\]]+)\]/g, (all, pre, n) => mByName[n.toLowerCase()] ? `${pre}[${mByName[n.toLowerCase()].name}]` : all);
  const ms = { name, table: home, dax, format: FMT[m.format] || FMT.nombre, description: m.description || '', calc: m.calcul && typeof m.calcul === 'object' ? m.calcul : null };
  measures.push(ms); mByName[name.toLowerCase()] = ms;
  if (name.toLowerCase() !== String(m.nom).toLowerCase()) mByName[String(m.nom).toLowerCase()] = ms;
}

// --- 3. Valider les visuels ---
const parseField = s => {
  s = String(s || '').trim();
  let m = s.match(/^(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_]*))\[([^\]]+)\]$/);
  if (m) { const t = m[1] || m[2]; if (colOf(t, m[3])) return { kind: 'col', table: t, col: m[3], type: colOf(t, m[3]).type }; if (mByName[m[3].toLowerCase()]) return { kind: 'measure', m: mByName[m[3].toLowerCase()] }; return null; }
  m = s.match(/^\[([^\]]+)\]$/) || s.match(/^(.+)$/);
  const ms = m && mByName[m[1].toLowerCase()];
  if (ms) return { kind: 'measure', m: ms };
  const hits = tables.filter(t => colOf(t.name, s));
  return hits.length === 1 ? { kind: 'col', table: hits[0].name, col: s, type: colOf(hits[0].name, s).type } : null;
};
// Tables atteignables en suivant les relations plusieurs -> un
const reach = t => { const seen = new Set([t]), st = [t]; while (st.length) { const x = st.pop(); relations.filter(r => r.from === x).forEach(r => { if (!seen.has(r.to)) { seen.add(r.to); st.push(r.to); } }); } return seen; };
const homeOf = f => f.kind === 'measure' ? f.m.table : f.table;
const AGG = { sum: 0, avg: 1, count: 5, min: 3, max: 4 };
const AGG_LABEL = { sum: 'Sum', avg: 'Average', count: 'Count', min: 'Min', max: 'Max' };
const visuels = [];
for (const v of (plan.visuels || [])) {
  let type = String(v.type || '').toLowerCase();
  const titre = String(v.titre || '').slice(0, 120);
  const why = msg => notes.push(`Visuel « ${titre || type} » écarté (${msg}).`);
  if (type === 'table') {
    const fs = (v.colonnes || []).map(parseField).filter(Boolean).slice(0, 7);
    const cols = fs.filter(f => f.kind === 'col'), ms = fs.filter(f => f.kind === 'measure');
    if (fs.length < 2 || !cols.length) { why('colonnes invalides'); continue; }
    // Un tableau doit contenir des chiffres : sinon c'est une simple liste de référence, inutile pour un lecteur
    if (!ms.length && !cols.some(c => c.type === 'number')) { why('tableau sans aucun chiffre'); continue; }
    const homes = ms.length ? [...new Set(ms.map(m => m.m.table))] : [cols[0].table];
    if (!homes.every(h => cols.every(c => reach(h).has(c.table)))) { why('colonnes de tables non liées'); continue; }
    visuels.push({ type, titre: titre.replace(/[^\p{L}]/gu, '').length < 6 ? 'Synthèse par ' + cols[0].col.replace(/_/g, ' ') : titre, colonnes: fs });
    continue;
  }
  const y = parseField(v.y);
  if (!y) { why('valeur introuvable : ' + v.y); continue; }
  let agg = AGG[v.agregation] !== undefined ? v.agregation : 'sum';
  if (y.kind === 'col' && y.type !== 'number') agg = 'count';
  if (type === 'card') { visuels.push({ type, titre: titre.replace(/[^\p{L}]/gu, '').length < 3 ? (y.kind === 'measure' ? y.m.name : y.col.replace(/_/g, ' ')) : titre, y, agg }); continue; }
  const x = parseField(v.x);
  if (!x || x.kind !== 'col') { why('axe introuvable : ' + v.x); continue; }
  if (!reach(homeOf(y)).has(x.table)) { why('axe et valeur dans des tables non liées'); continue; }
  let waterfall = false; if (type === 'waterfall' || type === 'cascade') { waterfall = true; type = 'column'; }
  if (type === 'line' && x.type !== 'date') type = 'column';
  if (type === 'donut' && (x.type !== 'text' || distinct(x.table, x.col) > 8)) type = 'bar';
  if (!['line', 'column', 'bar', 'donut'].includes(type)) type = 'column';
  let leg = v.legende ? parseField(v.legende) : null;
  if (!leg || leg.kind !== 'col' || leg.type !== 'text' || distinct(leg.table, leg.col) > 10 || !reach(homeOf(y)).has(leg.table) || (leg.table === x.table && leg.col === x.col) || type === 'donut') leg = null;
  if (waterfall) leg = null;
  // Titre absent ou trop court : titre descriptif construit automatiquement
  let tt = titre; if (tt.replace(/[^\p{L}]/gu, '').length < 6) tt = `${y.kind === 'measure' ? y.m.name : y.col.replace(/_/g, ' ')} par ${x.col.replace(/_/g, ' ')}`;
  visuels.push({ type, titre: tt, x, y, agg, leg, waterfall });
}
if (!visuels.length) {
  measures.forEach(m => visuels.length < 4 && visuels.push({ type: 'card', titre: m.name, y: { kind: 'measure', m }, agg: 'sum' }));
  const t0 = tables[0];
  visuels.push({ type: 'table', titre: 'Données : ' + t0.name, colonnes: t0.columns.slice(0, 6).map(c => ({ kind: 'col', table: t0.name, col: c.name })) });
}
{ const c = visuels.filter(v => v.type === 'card').slice(0, 5), o = visuels.filter(v => v.type !== 'card').slice(0, 10); visuels.length = 0; visuels.push(...c, ...o); }
// Complément automatique : si Gemini propose trop peu de graphiques pour un fichier riche,
// on ajoute des graphiques « indicateur par dimension » sur les axes non encore utilisés
{
  const charts = () => visuels.filter(v => !['card', 'table', 'slicer'].includes(v.type)).length;
  const target = tables.length >= 3 ? 8 : 5;
  if (charts() < target && measures.length) {
    const used = new Set(visuels.filter(v => v.x).map(v => `${v.x.table}.${v.x.col}`));
    const isCode = n => /(^|_)(code|id|ref|reference|numero|no|cle)($|_)/i.test(n);
    const dims = [];
    tables.forEach(t => t.columns.forEach(c => { if (c.type !== 'text' || isCode(c.name)) return; const n = distinct(t.name, c.name); if (n >= 2 && n <= 15 && n < t.rows.length) dims.push({ kind: 'col', table: t.name, col: c.name, type: 'text', n, ref: t.rows.length < 100 ? 0 : 1 }); }));
    dims.sort((a, b) => a.ref - b.ref || a.n - b.n);   // d'abord les référentiels (division, zone, gamme…), puis les axes des tables de faits
    const add = [...measures.filter(m => m.format !== FMT.pct), ...measures.filter(m => m.format === FMT.pct)];
    let added = 0;
    let mi = 0;
    for (const d of dims) for (let k = 0; k < add.length; k++) {
      if (charts() >= target) break;
      const m = add[(mi + k) % add.length];
      const key = `${d.table}.${d.col}`;
      if (used.has(key) || !reach(m.table).has(d.table)) continue;
      if (visuels.some(v => v.x && v.y && v.x.table === d.table && v.x.col === d.col && v.y.kind === 'measure' && v.y.m === m)) continue;
      const lab = d.col.replace(/_/g, ' ');
      visuels.push({ type: d.n <= 6 && m.format !== FMT.pct && !/\s-\s/.test(m.dax) && !visuels.some(v => v.type === 'donut') ? 'donut' : (d.n > 6 ? 'bar' : 'column'), titre: `${m.name} par ${lab}`, x: d, y: { kind: 'measure', m }, agg: 'sum', leg: null, auto: true });
      used.add(key); added++; mi++; break;
    }
    if (added) notes.push(`${added} graphique(s) ajouté(s) automatiquement pour couvrir les dimensions non analysées.`);
  }
}
// Filtre (segment) : la date ou la catégorie principale des graphiques
{
  const xs = visuels.filter(v => v.x).map(v => v.x);
  const sf = xs.find(x => x.type === 'date') || xs.find(x => x.type === 'text' && distinct(x.table, x.col) <= 30);
  if (sf) visuels.push({ type: 'slicer', titre: 'Filtre : ' + sf.col.replace(/_/g, ' '), x: sf });
}
const AGG_LABEL_FR = AGG_LABEL;
// --- 9. Calcul des chiffres par n8n (pour le rapport écrit : Gemini ne fait qu'interpréter) ---
const ctx = src.contexte || {};
const tIdx = (t, c) => T[t].columns.findIndex(x => x.name === c);
function getter(home, ref) {
  const f = typeof ref === 'string' ? parseField(ref) : ref;
  if (!f || f.kind !== 'col') return null;
  if (f.table === home) { const i = tIdx(home, f.col); return r => r[i]; }
  // chemin home -> ... -> table cible en suivant les relations plusieurs -> un
  const prev = { [home]: null }, st = [home];
  while (st.length) { const x = st.shift(); relations.filter(r => r.from === x).forEach(r => { if (!(r.to in prev)) { prev[r.to] = r; st.push(r.to); } }); }
  if (!(f.table in prev)) return null;
  const path = []; for (let t = f.table; prev[t]; t = prev[t].from) path.unshift(prev[t]);
  const steps = path.map(r => { const ia = tIdx(r.from, r.fromCol), ib = tIdx(r.to, r.toCol); const map = new Map(T[r.to].rows.map(x => [x[ib], x])); return row => row && map.get(row[ia]); });
  const fi = tIdx(f.table, f.col);
  return r => { let x = r; for (const s of steps) x = s(x); return x ? x[fi] : null; };
}
const OPS = { '=': (a, b) => String(a) === String(b), '<>': (a, b) => String(a) !== String(b), '>': (a, b) => a > b, '<': (a, b) => a < b, '>=': (a, b) => a >= b, '<=': (a, b) => a <= b };
function aggFn(home, a) {
  if (!a || typeof a !== 'object') return null;
  const fn = String(a.fn || '').toLowerCase();
  if (!['sum', 'avg', 'count', 'min', 'max', 'distinctcount', 'sumproduct'].includes(fn)) return null;
  const g = a.col ? getter(home, a.col) : null, g2 = a.col2 ? getter(home, a.col2) : null;
  if (a.col && !g) return null; if (fn !== 'count' && !g) return null; if (fn === 'sumproduct' && !g2) return null;
  const filters = [];
  for (const fl of (a.filtres || [])) { const fg = getter(home, fl.col); if (!fg || !OPS[fl.op || '=']) return null; const num = typeof fl.val === 'number' || (fl.val !== '' && !isNaN(Number(fl.val))); filters.push(r => { const v = fg(r); return OPS[fl.op || '='](num && typeof v === 'number' ? v : v, num && typeof v === 'number' ? Number(fl.val) : fl.val); }); }
  const k = Number(a.facteur) || 1;
  return rows => {
    const rs = rows.filter(r => filters.every(f => f(r)));
    let res;
    if (fn === 'count') res = g ? rs.filter(r => g(r) !== null).length : rs.length;
    else if (fn === 'sumproduct') res = rs.reduce((s, r) => { const x = g(r), y = g2(r); return x !== null && y !== null ? s + x * y : s; }, 0);
    else { const v = rs.map(g).filter(x => x !== null); if (fn === 'distinctcount') res = new Set(v).size; else if (!v.length) res = null; else if (fn === 'sum') res = v.reduce((s, x) => s + x, 0); else if (fn === 'avg') res = v.reduce((s, x) => s + x, 0) / v.length; else if (fn === 'min') res = Math.min(...v); else res = Math.max(...v); }
    return res === null ? null : res * k;
  };
}
// Calcul déduit directement du DAX quand il est simple : SUM(T[c]), A - B, A + B, DIVIDE(A, B)
function calcFromDax(dax) {
  const d = String(dax || '').trim();
  const split = (str, ch) => { let dep = 0; for (let i = str.length - 1; i > 0; i--) { const c = str[i]; if (c === ')') dep++; else if (c === '(') dep--; else if (dep === 0 && c === ch && str[i - 1] === ' ') return [str.slice(0, i).trim(), str.slice(i + 1).trim()]; } return null; };
  const AG = { SUM: 'sum', AVERAGE: 'avg', MIN: 'min', MAX: 'max', COUNT: 'count', DISTINCTCOUNT: 'distinctcount' };
  const simple = x => {
    x = x.trim(); while (/^\(.*\)$/.test(x) && (() => { let dep = 0; for (let i = 0; i < x.length - 1; i++) { if (x[i] === '(') dep++; if (x[i] === ')') dep--; if (dep === 0) return false; } return true; })()) x = x.slice(1, -1).trim();
    let m = x.match(/^([A-Z]+)\(\s*((?:'[^']+'|[A-Za-z_][A-Za-z0-9_]*)\[[^\]]+\])\s*\)$/i);
    if (m && AG[m[1].toUpperCase()]) return { fn: AG[m[1].toUpperCase()], col: m[2].replace(/'/g, '') };
    m = x.match(/^COUNTROWS\(\s*'?([A-Za-z_][A-Za-z0-9_]*)'?\s*\)$/i); if (m) return { fn: 'count' };
    return null;
  };
  let p = split(d, '-'); if (p) { const a = simple(p[0]), b = simple(p[1]); return a && b ? { type: 'diff', a, b } : null; }
  p = split(d, '+'); if (p) { const a = simple(p[0]), b = simple(p[1]); return a && b ? { type: 'somme', a, b } : null; }
  let m = d.match(/^DIVIDE\((.*)\)$/i);
  if (m) { let dep = 0, cut = -1; const inner = m[1]; for (let i = 0; i < inner.length; i++) { const c = inner[i]; if (c === '(') dep++; else if (c === ')') dep--; else if (c === ',' && dep === 0) { cut = i; break; } } if (cut > 0) { const a = simple(inner.slice(0, cut)), b = simple(inner.slice(cut + 1)); if (a && b) return { type: 'ratio', num: a, den: b }; } return null; }
  const a = simple(d); return a ? { type: 'agg', ...a } : null;
}
function calcFn(m) {
  const fromDax = calcFromDax(m.dax);
  if (fromDax) { if (m.calc && JSON.stringify(m.calc.type) !== JSON.stringify(fromDax.type)) notes.push(`Indicateur « ${m.name} » : calcul recalé sur la formule DAX.`); m.calc = fromDax; }
  const c = m.calc; if (!c) return null;
  if (c.type === 'diff' || c.type === 'somme') { const a = aggFn(m.table, c.a), b = aggFn(m.table, c.b); if (!a || !b) return null; const sg = c.type === 'diff' ? -1 : 1, k = Number(c.facteur) || 1; return rows => { const x = a(rows), y = b(rows); return x === null && y === null ? null : ((x || 0) + sg * (y || 0)) * k; }; }
  if (c.type === 'ratio') { const n = aggFn(m.table, c.num), d = aggFn(m.table, c.den); if (!n || !d) return null; const k = Number(c.facteur) || 1; return rows => { const a = n(rows), b = d(rows); return a === null || !b ? null : a / b * k; }; }
  return aggFn(m.table, c);
}
const fmtNum = (v, f) => {
  if (v === null || v === undefined || isNaN(v)) return 'n.d.';
  const fr = (x, d) => x.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  if (f === '0.0%') return fr(v * 100, 1) + ' %';
  if (f === '#,0 €') return fr(v, 0) + ' €';
  if (f === '#,0') return fr(v, 0);
  return fr(v, Math.abs(v) >= 100 ? 0 : 2);
};
// Dates plausibles seulement : les dates aberrantes (1899, 2027…) sont signalées par le contrôle qualité mais exclues des comparaisons
const TODAY = new Date().toISOString().slice(0, 10);
const okDate = v => typeof v === 'string' && v >= '1950-01-01' && v <= TODAY;
// Évolution annuelle : dernière année vs précédente, sur les mêmes mois (comparaison à périmètre comparable)
function yoy(home, fn, rowsSel) {
  const ci = T[home].columns.findIndex(c => c.type === 'date'); if (ci < 0) return null;
  const rows = rowsSel || T[home].rows;
  const ys = [...new Set(T[home].rows.map(r => r[ci]).filter(okDate).map(v => v.slice(0, 4)))].sort();
  if (ys.length < 2) return null;
  const Y = ys[ys.length - 1], Y1 = String(+Y - 1); if (!ys.includes(Y1)) return null;
  const mY = new Set(T[home].rows.map(r => r[ci]).filter(v => typeof v === 'string' && v.startsWith(Y)).map(v => v.slice(5, 7)));
  const rY = rows.filter(r => typeof r[ci] === 'string' && r[ci].startsWith(Y)), rY1 = rows.filter(r => typeof r[ci] === 'string' && r[ci].startsWith(Y1) && mY.has(r[ci].slice(5, 7)));
  const a = fn(rY), b = fn(rY1);
  return { Y, Y1, mois: mY.size, vY: a, vY1: b, var: a !== null && b ? (a - b) / Math.abs(b) : null };
}
const fmtVar = (e, f, abs) => { if (!e || e.vY === null || e.vY1 === null) return null; if (abs) { const d = e.vY - e.vY1; return `${d >= 0 ? '+' : '-'}${fmtNum(Math.abs(d), f)}`; } if (f === '0.0%') { const d = (e.vY - e.vY1) * 100; if (Math.abs(d) < 0.05) return 'stable'; return `${d >= 0 ? '+' : ''}${d.toFixed(1).replace('.', ',')}\u00a0pt`; } return e.var === null ? null : `${e.var >= 0 ? '+' : ''}${(e.var * 100).toFixed(1).replace('.', ',')}\u00a0%`; };
const kpis = [];
measures.forEach(m => { m.fn = calcFn(m); if (!m.fn) notes.push(`Indicateur « ${m.name} » : chiffre non recalculable hors Power BI (voir le rapport Power BI).`); });
// Garde-fou : un « pourcentage » dont la valeur dépasse 1,5 est en réalité déjà exprimé en % (ex. 5,36 au lieu de 0,0536)
measures.forEach(m => {
  if (m.format !== '0.0%' || !m.fn) return;
  const v = m.fn(T[m.table].rows);
  if (v !== null && Math.abs(v) > 1.5) {
    const f0 = m.fn; m.fn = rows => { const x = f0(rows); return x === null ? null : x / 100; };
    m.dax = `DIVIDE(${m.dax}, 100)`;
    notes.push(`Indicateur « ${m.name} » : valeur déjà exprimée en %, convertie automatiquement pour l'affichage.`);
  }
});
measures.forEach(m => { if (m.format !== FMT.euro || !m.fn) return; const a = Math.abs(m.fn(T[m.table].rows) || 0); m.pbiFormat = m.format; });
measures.forEach(m => {
  const v = m.fn ? m.fn(T[m.table].rows) : null, k = { nom: m.name, valeur: v, texte: fmtNum(v, m.format), description: m.description, dax: m.dax };
  const isDiff = m.calc && m.calc.type === 'diff';
  const e = m.fn ? yoy(m.table, m.fn) : null, vt = fmtVar(e, m.format, isDiff);
  if (vt) k.evolution = `${e.Y} : ${fmtNum(e.vY, m.format)} ; ${e.Y1} : ${fmtNum(e.vY1, m.format)} ; variation ${vt}${e.mois < 12 ? ` (sur les ${e.mois} mêmes mois)` : ''}`;
  kpis.push(k);
});
// Impact des lignes suspectes : indicateurs recalculés sans elles
const susp = src.suspectes || {};
const impact = [];
measures.forEach(m => {
  if (!m.fn || !(susp[m.table] || []).length) return;
  const bad = new Set(susp[m.table]);
  const avec = m.fn(T[m.table].rows), sans = m.fn(T[m.table].rows.filter((r, i) => !bad.has(i)));
  if (avec === null || sans === null) return;
  const ecart = avec ? (sans - avec) / Math.abs(avec) : null;
  impact.push({ indicateur: m.name, avec: fmtNum(avec, m.format), sans: fmtNum(sans, m.format), ecart: ecart === null ? 'n.d.' : (ecart >= 0 ? '+' : '') + (ecart * 100).toFixed(1).replace('.', ',') + '\u00a0%', lignes_exclues: bad.size, table: m.table });
});

function seriesFor(v) {
  // valeur à agréger : mesure (avec son calcul) ou colonne agrégée
  let home, evalRows, fmt;
  if (v.y.kind === 'measure') { if (!v.y.m.fn) return null; home = v.y.m.table; evalRows = v.y.m.fn; fmt = v.y.m.format; }
  else { home = v.y.table; const fn = aggFn(home, { fn: v.agg, col: `${v.y.table}[${v.y.col}]` }); if (!fn) return null; evalRows = fn; fmt = v.agg === 'count' ? '#,0' : (/EUR/.test(v.y.col) ? '#,0 €' : '#,0.##'); }
  const rows = T[home].rows;
  if (v.type === 'card') { const val = evalRows(rows); return { valeur: val, texte: fmtNum(val, fmt) }; }
  const gx = getter(home, v.x); if (!gx) return null;
  const gl = v.leg ? getter(home, v.leg) : null;
  const byMonth = v.x.type === 'date' && new Set(rows.map(gx)).size > 24;
  const key = r => { const x = gx(r); return x === null ? null : (byMonth ? String(x).slice(0, 7) : x); };
  const groups = new Map();
  rows.forEach(r => { const k = key(r); if (k === null) return; if (v.x.type === 'date' && !okDate(String(gx(r)))) return; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
  let cats = [...groups.keys()];
  const total = new Map(cats.map(c => [c, evalRows(groups.get(c))]));
  if (v.x.type === 'date') cats.sort(); else cats.sort((a, b) => (total.get(b) ?? -Infinity) - (total.get(a) ?? -Infinity));
  let autres = null;
  if (v.x.type !== 'date' && cats.length > 12) { const rest = cats.slice(11); autres = rest; cats = cats.slice(0, 11); }
  const labels = cats.map(String).concat(autres ? ['Autres'] : []);
  const subset = (c, extra) => (c === 'Autres' ? autres.flatMap(a => groups.get(a)) : groups.get(c)).filter(extra || (() => true));
  let series;
  if (gl) {
    const legs = [...new Set(rows.map(gl).filter(x => x !== null))].slice(0, 6);
    series = legs.map(l => ({ nom: String(l), valeurs: labels.map(c => evalRows(subset(c, r => gl(r) === l))) }));
  } else series = [{ nom: v.y.kind === 'measure' ? v.y.m.name : `${({ sum: 'Somme', avg: 'Moyenne', count: 'Nombre', min: 'Minimum', max: 'Maximum' })[v.agg]} de ${v.y.col.replace(/_/g, ' ')}`, valeurs: labels.map(c => evalRows(subset(c))) }];
  series.forEach(s => s.valeurs = s.valeurs.map(x => x === null ? null : Math.round(x * 10000) / 10000));
  return { categories: labels, series, format: fmt, regroupe_par_mois: byMonth };
}
// Croissance par catégorie (dernière année vs précédente) : répond aux questions « qui porte la croissance ? »
function croissanceFor(v, s) {
  if (v.leg || v.x.type === 'date') return null;
  let home, fn, fmt, abs = false;
  if (v.y.kind === 'measure') { if (!v.y.m.fn) return null; home = v.y.m.table; fn = v.y.m.fn; fmt = v.y.m.format; abs = !!(v.y.m.calc && v.y.m.calc.type === 'diff'); }
  else { home = v.y.table; fn = aggFn(home, { fn: v.agg, col: `${v.y.table}[${v.y.col}]` }); fmt = s.format; if (!fn) return null; }
  const gx = getter(home, v.x); if (!gx) return null;
  const out = [];
  for (const c of s.categories) { if (c === 'Autres') continue; const e = yoy(home, fn, T[home].rows.filter(r => String(gx(r)) === String(c))); const vt = fmtVar(e, fmt, abs); if (vt) out.push({ c, d: (fmt === '0.0%' || abs) ? e.vY - e.vY1 : e.var, t: `${c} : ${vt} (${fmtNum(e.vY1, fmt)} → ${fmtNum(e.vY, fmt)})`, Y: e.Y, Y1: e.Y1, mois: e.mois }); }
  if (!out.length) return null;
  out.sort((a, b) => b.d - a.d);
  return { periode: `${out[0].Y} vs ${out[0].Y1}${out[0].mois < 12 ? ` (sur les ${out[0].mois} mêmes mois)` : ''}`, valeurs: out.map(x => x.t) };
}
const graphiques = [];
visuels.forEach((v, i) => {
  if (v.type === 'table' || v.type === 'slicer') return;
  const s = seriesFor(v);
  if (!s) { notes.push(`Graphique « ${v.titre} » : chiffres non recalculables pour le rapport écrit.`); return; }
  if (s.categories && s.categories.every(c => /^\d{4}-\d{2}(-01)?$/.test(String(c)))) s.categories = s.categories.map(c => String(c).slice(0, 7));
  const o = (plan.visuels || []).find(p => p.titre === v.titre);
  if (v.type === 'card') { if (!(v.y.kind === 'measure' && kpis.some(k => k.nom === v.y.m.name)) && !kpis.some(k => k.nom === v.titre)) kpis.push({ nom: v.titre, valeur: s.valeur, texte: s.texte, description: '' }); return; }
  graphiques.push({ id: 'G' + (graphiques.length + 1), type: v.type, titre: v.titre, axe: v.x.col, valeur: v.y.kind === 'measure' ? v.y.m.name : v.y.col, pourquoi: o && o.pourquoi || '', ...s,
    textes: s.series.map(se => ({ serie: se.nom, valeurs: s.categories.map((c, j) => `${c} : ${fmtNum(se.valeurs[j], s.format)}`) })), croissance: croissanceFor(v, s) });
  const g = graphiques[graphiques.length - 1];
  // Libellés longs : barres horizontales dans le rapport écrit (plus lisible)
  if (g.type === 'column' && g.categories.length > 4 && Math.max(...g.categories.map(c => String(c).length)) > 10) g.type = 'bar';
});
const facts = {
  contexte: ctx, titre: plan.titre_rapport || 'Analyse des données', type_donnees: plan.type_donnees || '',
  tables: tables.map(t => ({ nom: t.name, feuille: t.sheet, lignes: t.rows.length, colonnes: t.columns.length })),
  relations, indicateurs: kpis, graphiques, qualite: src.qualite || [], impact_qualite: impact, lignes_suspectes: Object.fromEntries(Object.entries(susp).map(([k, v]) => [k, v.length])),
  premiere_analyse: { resume: plan.resume, points_cles: plan.points_cles, risques: plan.risques_ou_alertes, recommandations: plan.recommandations },
  controles: notes
};


// --- 4. JSON des visuels (format PBIR, d'après le modèle réel) ---
const hex = n => [...Array(n)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
const uuid = () => `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`;
const lit = s => ({ expr: { Literal: { Value: "'" + String(s).replace(/'/g, "''") + "'" } } });
const colF = (t, c) => ({ Column: { Expression: { SourceRef: { Entity: t } }, Property: c } });
const colP = f => ({ field: colF(f.table, f.col), queryRef: `${f.table}.${f.col}`, nativeQueryRef: f.col });
const valP = (f, a) => f.kind === 'measure'
  ? { field: { Measure: { Expression: { SourceRef: { Entity: f.m.table } }, Property: f.m.name } }, queryRef: `${f.m.table}.${f.m.name}`, nativeQueryRef: f.m.name }
  : { field: { Aggregation: { Expression: colF(f.table, f.col), Function: AGG[a] } }, queryRef: `${AGG_LABEL[a]}(${f.table}.${f.col})`, nativeQueryRef: `${AGG_LABEL[a]} of ${f.col}` };
// --- 4b. Mise en forme conditionnelle (couleurs par mesure « valeur de champ », format standard Power BI) ---
const CF_INV = String(plan.ecarts_favorables || '').toLowerCase().startsWith('neg');
const CF = { neg: CF_INV ? '#1E8449' : '#C0392B', pos: CF_INV ? '#C0392B' : '#1E8449', barre: '#9DC3E6', barreNeg: '#F1A9A0', axe: '#7F7F7F' };
const cfMeasures = []; let cfN = 0;
const DAXAGG = { sum: 'SUM', avg: 'AVERAGE', count: 'COUNT', min: 'MIN', max: 'MAX' };
const dcol = (t, c) => `${q(t)}[${String(c).replace(/\]/g, ']]')}]`;
const colHasNeg = (t, c) => { if (!T[t]) return false; const i = T[t].columns.findIndex(x => x.name === c); return i >= 0 && T[t].rows.some(r => typeof r[i] === 'number' && r[i] < 0); };
const colIsNum = (t, c) => { const x = colOf(t, c); return !!(x && x.type === 'number'); };
const SIGNE = /ecart|écart|variation|var_|delta|diff/i;
const lc = c => ({ solid: { color: { expr: { Literal: { Value: `'${c}'` } } } } });
const measRef = m => ({ solid: { color: { expr: { Measure: { Expression: { SourceRef: { Entity: m.table } }, Property: m.name } } } } });
function cfMeasure(table, valueDax, colors) {
  const m = { table, name: `_CF_${++cfN}`, dax: colors || `VAR v = ${valueDax} RETURN IF(ISBLANK(v), BLANK(), IF(v < 0, "${CF.neg}", "${CF.pos}"))`, format: '', hidden: true };
  cfMeasures.push(m); return m;
}
function isSigned(v) {
  if (v.signed) return true;
  if (!v.y || v.ys) return false;
  const name = v.y.kind === 'measure' ? v.y.m.name : v.y.col;
  let neg = false; try { const s = seriesFor(v); neg = !!(s && s.series.some(x => x.valeurs.some(y => y !== null && y < 0))); } catch (e) {}
  return neg || SIGNE.test(name) || (v.y.kind === 'col' && colHasNeg(v.y.table, v.y.col));
}
const isWaterfall = v => v.type === 'column' && !v.leg && !v.noWaterfall && (v.waterfall || (isSigned(v) && (() => { try { const s = seriesFor(v); return s && s.categories.length <= 12; } catch (e) { return false; } })()));
function condFormat(v) {
  if (v.type === 'table') {
    const values = [];
    v.colonnes.forEach(f => {
      if (f.kind === 'measure') {
        const ref = `${f.m.table}.${f.m.name}`;
        if (SIGNE.test(f.m.name) || (f.m.calc && f.m.calc.type === 'diff')) { const m = cfMeasure(f.m.table, `[${f.m.name.replace(/\]/g, ']]')}]`); values.push({ properties: { fontColor: measRef(m) }, selector: { data: [{ dataViewWildcard: { matchingOption: 1 } }], metadata: ref } }); }
        else if (f.m.format !== FMT.pct) values.push({ properties: { dataBars: { positiveColor: lc(CF.barre), negativeColor: lc(CF.barreNeg), axisColor: lc(CF.axe), reverseDirection: { expr: { Literal: { Value: 'false' } } }, hideText: { expr: { Literal: { Value: 'false' } } } } }, selector: { metadata: ref } });
        return;
      }
      const ref = `${f.table}.${f.col}`, sel = { data: [{ dataViewWildcard: { matchingOption: 1 } }], metadata: ref };
      if (f.table === 'Qualite_Donnees' && f.col === 'Gravite') {
        const m = cfMeasure('Qualite_Donnees', null, `SWITCH(SELECTEDVALUE('Qualite_Donnees'[Gravite]), "Élevée", "#F4B6B6", "Moyenne", "#FCE4C4", "Faible", "#DFF0D8", BLANK())`);
        values.push({ properties: { backColor: measRef(m) }, selector: sel });
      } else if (!colIsNum(f.table, f.col) || f.table === 'Analyse_IA') return;
      else if (colHasNeg(f.table, f.col) || SIGNE.test(f.col)) {
        const m = cfMeasure(f.table, `SUM(${dcol(f.table, f.col)})`);
        values.push({ properties: { fontColor: measRef(m) }, selector: sel });
      } else values.push({ properties: { dataBars: { positiveColor: lc(CF.barre), negativeColor: lc(CF.barreNeg), axisColor: lc(CF.axe), reverseDirection: { expr: { Literal: { Value: 'false' } } }, hideText: { expr: { Literal: { Value: 'false' } } } } }, selector: { metadata: ref } });
    });
    return values.length ? { values } : null;
  }
  if ((v.type === 'column' || v.type === 'bar') && !v.leg) {
    if (!isSigned(v)) return null;
    if (isWaterfall(v)) return { sentimentColors: [{ properties: { increaseFill: lc(CF.pos), decreaseFill: lc(CF.neg), totalFill: lc((ctx.theme && ctx.theme.principale) || '#1F3864') } }] };
    const dax = v.y.kind === 'measure' ? `[${v.y.m.name.replace(/\]/g, ']]')}]` : `${DAXAGG[v.agg] || 'SUM'}(${dcol(v.y.table, v.y.col)})`;
    const m = cfMeasure(v.y.kind === 'measure' ? v.y.m.table : v.y.table, dax);
    return { dataPoint: [{ properties: { fill: measRef(m) }, selector: { data: [{ dataViewWildcard: { matchingOption: 1 } }] } }] };
  }
  return null;
}
const VTYPE = { line: 'lineChart', column: 'clusteredColumnChart', bar: 'clusteredBarChart', donut: 'donutChart', card: 'cardVisual', table: 'tableEx', slicer: 'slicer' };
function visualJson(v, pos, z) {
  const name = hex(20);
  let qs, sort;
  if (v.type === 'card') qs = { Data: { projections: [valP(v.y, v.agg)] }, Rows: { projections: [] } };
  else if (v.type === 'table') qs = { Values: { projections: v.colonnes.map(f => f.kind === 'measure' ? valP(f) : colP(f)) } };
  else if (v.type === 'slicer') qs = { Values: { projections: [{ ...colP(v.x), active: true }] } };
  else {
    const X = v.xPbi || v.x;
    qs = { Category: { projections: [{ ...colP(X), active: true }] }, Y: { projections: (v.ys || [v.y]).map(y => valP(y, v.agg)) } };
    if (v.leg) qs.Series = { projections: [colP(v.leg)] };
    if (isWaterfall(v)) sort = { sort: [{ field: valP(v.y, v.agg).field, direction: 'Descending' }], isDefaultSort: true };
    else sort = (v.type === 'line' || v.sortX) ? { sort: [{ field: colF(X.table, X.col), direction: 'Ascending' }], isDefaultSort: true }
      : { sort: [{ field: valP(v.y, v.agg).field, direction: 'Descending' }], isDefaultSort: true };
  }
  const visual = { visualType: isWaterfall(v) ? 'waterfallChart' : VTYPE[v.type], query: { queryState: qs }, drillFilterOtherVisuals: true };
  if (sort) visual.query.sortDefinition = sort;
  const cfo = condFormat(v); if (cfo) visual.objects = cfo;
  const B = b => ({ expr: { Literal: { Value: b ? 'true' : 'false' } } });
  visual.visualContainerObjects = { subTitle: [{ properties: { show: B(false) } }] };
  if (v.titre) visual.visualContainerObjects.title = [{ properties: { show: B(v.type !== 'card'), text: lit(v.titre) } }];
  if (v.type === 'slicer') visual.objects = { ...(visual.objects || {}), data: [{ properties: { mode: { expr: { Literal: { Value: "'Dropdown'" } } } } }] };
  if (v.type === 'table') visual.objects = { ...(visual.objects || {}), total: [{ properties: { totals: B(false) } }] };
  return { name, json: { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.12.0/schema.json', name, position: { ...pos, z, tabOrder: z }, visual } };
}

// --- 5. Mise en page ---
const W = 1920, H = 1080, M = 30, G = 20;
function layout(list) {
  const cards = list.filter(v => v.type === 'card' || v.type === 'slicer').slice(0, 6), others = list.filter(v => v.type !== 'card' && v.type !== 'slicer');
  const out = []; let top = M;
  if (cards.length) { const rh = cards.some(v => v.type === 'card') ? 150 : 90; const cw = cards.length === 1 && rh === 90 ? 420 : (W - 2 * M - G * (cards.length - 1)) / cards.length; cards.forEach((v, i) => out.push([v, { x: M + i * (cw + G), y: top, width: cw, height: rh }])); top += rh + G; }
  if (others.length) {
    const nc = others.length <= 2 ? Math.max(others.length, others.length === 1 && others[0].type === 'table' ? 2 : 1) : (others.length <= 4 ? 2 : 3), nr = Math.ceil(others.length / nc);
    const cw = (W - 2 * M - G * (nc - 1)) / nc, rh = (H - top - M - G * (nr - 1)) / nr;
    others.forEach((v, i) => out.push([v, { x: M + (i % nc) * (cw + G), y: top + Math.floor(i / nc) * (rh + G), width: cw, height: rh }]));
  }
  return out;
}


const promptRedaction = `Tu es analyste senior (finance, risques, contrôle de gestion). Rédige en français le texte d'un rapport professionnel de 5 à 10 pages à partir des RÉSULTATS ci-dessous.

CONTEXTE : objectif = ${ctx.objectif || ''} ; question de l'utilisateur = ${ctx.question || '(aucune)'} ; destinataire = ${ctx.destinataire || ''}.
Adapte le niveau de détail et le ton au destinataire (direction : synthétique et orienté décision ; comité des risques : précis sur les risques et les seuils ; manager : opérationnel ; client : pédagogique). Si une question est posée, réponds-y explicitement dans la synthèse et dans les conclusions.

RÈGLES IMPÉRATIVES :
- N'utilise QUE les chiffres fournis (champs "texte", "textes", "evolution" et "croissance"), recopiés tels quels. N'invente aucun chiffre, aucun pourcentage, aucune tendance non visible dans les valeurs.
- CROISSANCE ≠ TAILLE : pour parler de croissance, de progression ou de recul, utilise uniquement "evolution" (indicateurs) et "croissance" (graphiques). Une entité qui a le plus gros chiffre n'est pas forcément celle qui croît le plus.
- Écris pour un directeur pressé : chaque paragraphe suit la logique constat → explication → conséquence pour la décision. Pas de phrase creuse (« démontre une assise solide », « vigilance accrue », « décisions stratégiques avec précision »).
- Vocabulaire métier uniquement : n'emploie jamais les mots table, modèle de données, relationnel, colonne, DAX, Gemini, n8n, graphique G1.
- Un même chiffre ne doit pas apparaître plus de 2 fois dans tout le rapport. Ne répète pas la liste des indicateurs dans la synthèse.
- Si un indicateur paraît incohérent (ex. un écart de 1 €, une masse salariale supérieure au chiffre d'affaires), signale-le comme point à vérifier au lieu de le commenter comme un résultat.
- Mets en gras avec **...** les chiffres et constats les plus importants (2 à 4 par paragraphe au maximum).
- Phrases claires, vocabulaire professionnel, pas de jargon inutile, pas de formules creuses.
- "reponse_question" : 2 à 3 phrases qui répondent directement et précisément à la question posée (ou, sans question, qui donnent les 2 messages principaux).
- LONGUEUR OBLIGATOIRE : synthèse = 2 à 3 paragraphes (200 à 300 mots au total) ; contexte = 2 paragraphes ; qualité = 1 à 2 paragraphes ; conclusions = 3 paragraphes (250 à 350 mots).
- "analyses" doit contenir EXACTEMENT une entrée pour CHAQUE graphique (${facts.graphiques.map(x => x.id).join(', ')}), dans cet ordre, chacune avec 2 ou 3 paragraphes d'interprétation (150 à 250 mots) : ce que montre le graphique, les écarts marquants (plus haut, plus bas, part du total), et ce que cela implique pour le destinataire. Ne regroupe jamais deux graphiques dans une même analyse.
- Donne 4 à 5 points clés, 3 alertes et 4 recommandations. Chaque recommandation est concrète (quoi, sur quel périmètre), a un responsable (fonction : DAF, contrôle de gestion, direction commerciale, DRH, achats...) et un indicateur de suivi chiffrable.

RÉSULTATS : ${JSON.stringify({
  titre: facts.titre, type_donnees: facts.type_donnees, tables: facts.tables, liens: facts.relations,
  indicateurs: facts.indicateurs.map(k => ({ nom: k.nom, texte: k.texte, definition: k.description, evolution: k.evolution })),
  graphiques: facts.graphiques.map(g => ({ id: g.id, type: g.type, titre: g.titre, axe: g.axe, valeur: g.valeur, textes: g.textes.map(t => ({ serie: t.serie, valeurs: t.valeurs.slice(0, 40) })), croissance: g.croissance })),
  qualite: facts.qualite.slice(0, 25), impact_des_anomalies: facts.impact_qualite, premiere_analyse: facts.premiere_analyse
})}

Réponds UNIQUEMENT en JSON :
{"titre":"titre du rapport","sous_titre":"une ligne","reponse_question":"2 à 3 phrases","synthese":["paragraphe",...],"chiffres_cles_commentaire":"1 paragraphe","points_cles":["..."],"contexte":["paragraphe"],"qualite":["paragraphe sur la fiabilité des données ; commente impact_des_anomalies (indicateurs avec et sans les lignes suspectes) et dis si les anomalies changent les conclusions"],"analyses":[{"id":"G1","titre":"titre parlant","interpretation":["paragraphe","paragraphe"],"a_retenir":"une phrase"}],"alertes":["..."],"conclusions":["paragraphe",...],"recommandations":[{"action":"...","responsable":"fonction","indicateur_suivi":"...","priorite":"Haute|Moyenne|Faible","horizon":"Immédiat|3 mois|6 mois|12 mois"}],"limites":["..."]}`;

// --- 6. Page "Analyse IA" ---
const analyse = []; let ordre = 1;
const add = (t, d) => d && analyse.push([ordre++, t, String(d)]);
add('Type de données', plan.type_donnees);
add('Résumé', plan.resume);
(plan.points_cles || []).forEach(t => add('Point clé', t));
(plan.risques_ou_alertes || []).forEach(t => add('Alerte', t));
(plan.recommandations || []).forEach(t => add('Recommandation', t));
measures.forEach(m => add('Indicateur : ' + m.name, `${m.description} — DAX : ${m.dax}`));
relations.forEach(r => add('Lien entre feuilles', `${r.from}[${r.fromCol}] → ${r.to}[${r.toCol}]`));
visuels.forEach(v => { const o = (plan.visuels || []).find(p => p.titre === v.titre); if (o && o.pourquoi) add('Choix du visuel : ' + v.titre, o.pourquoi); });
notes.forEach(n => add('Contrôle automatique', n));
if (!analyse.length) add('Résumé', 'Analyse indisponible');

// --- 7. Modèle sémantique (TMDL) ---
const q = s => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s) ? s : "'" + String(s).replace(/'/g, "''") + "'";
const mStr = s => '"' + s.replace(/"/g, '""') + '"';
const DT = { number: 'double', date: 'dateTime', text: 'string' };
const MT = { number: 'type number', date: 'type date', text: 'type text' };
function tableTmdl(name, cols, data, meas = []) {
  let t = `table ${q(name)}\n\tlineageTag: ${uuid()}\n\n`;
  for (const m of meas) t += `\tmeasure ${q(m.name)} = ${m.dax}\n` + ((m.pbiFormat || m.format) ? `\t\tformatString: ${m.pbiFormat || m.format}\n` : '') + (m.hidden ? `\t\tisHidden\n` : '') + `\t\tlineageTag: ${uuid()}\n\n`;
  for (const c of cols) {
    t += `\tcolumn ${q(c.name)}\n\t\tdataType: ${DT[c.type]}\n`;
    if (c.type === 'date') t += `\t\tformatString: Short Date\n`;
    if (c.int) t += `\t\tformatString: 0\n`;
    t += `\t\tlineageTag: ${uuid()}\n\t\tsummarizeBy: ${c.type === 'number' && !c.noSum ? 'sum' : 'none'}\n\t\tsourceColumn: ${c.name}\n\n\t\tannotation SummarizationSetBy = Automatic\n\n`;
    if (c.type === 'date') t += `\t\tannotation UnderlyingDateTimeDataType = Date\n\n`;
  }
  t += `\tpartition ${q(name)} = m\n\t\tmode: import\n\t\tsource =\n\t\t\t\tlet\n`
    + `\t\t\t\t    Source = Table.FromRows(Json.Document(${mStr(JSON.stringify(data))}), type table [${cols.map(c => `#"${c.name}" = any`).join(', ')}]),\n`
    + `\t\t\t\t    Typed = Table.TransformColumnTypes(Source, {${cols.map(c => `{"${c.name}", ${MT[c.type]}}`).join(', ')}}, "en-US")\n`
    + `\t\t\t\tin\n\t\t\t\t    Typed\n\n\tannotation PBI_ResultType = Table\n\n`;
  return t;
}

// --- 7b. Table de dates (Calendrier), indicateurs temporels et pages ---
let CAL = null; const calMeasures = [];
{
  const cands = [];
  tables.forEach(t => t.columns.forEach((c, i) => {
    if (c.type !== 'date') return;
    const ds = t.rows.map(r => r[i]).filter(v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) && okDate(v));
    const usedX = visuels.some(v => v.x && v.x.table === t.name && v.x.col === c.name);
    if (ds.length && (usedX || measures.some(m => m.table === t.name))) cands.push({ t: t.name, c: c.name, ds, n: t.rows.length, used: visuels.some(v => v.x && v.x.table === t.name && v.x.col === c.name) ? 1 : 0 });
  }));
  cands.sort((a, b) => (b.used - a.used) || (b.n - a.n));
  const k = cands[0];
  if (k && !T['Calendrier']) {
    const so = [...k.ds].sort(), y1 = +so[0].slice(0, 4), y2 = +so[so.length - 1].slice(0, 4);
    if (new Set(k.ds.map(d => d.slice(0, 7))).size >= 2 && y1 > 1900 && y2 - y1 <= 30)
      CAL = { fact: k.t, col: k.c, y1, y2, months: new Set(k.ds.map(d => d.slice(0, 7))).size, years: new Set(k.ds.map(d => d.slice(0, 4))).size, series: [] };
  }
}
if (CAL) {
  const taken = n => !!mByName[n.toLowerCase()] || T[CAL.fact].columns.some(c => c.name.toLowerCase() === n.toLowerCase()) || calMeasures.some(x => x.name.toLowerCase() === n.toLowerCase());
  const ref = n => `[${n.replace(/\]/g, ']]')}]`;
  const addM = (name, dax, format) => { name = cleanMeasureName(name); if (!name || taken(name)) return null; const x = { name, table: CAL.fact, dax, format }; calMeasures.push(x); return x; };
  let base = measures.filter(m => m.table === CAL.fact && m.format !== FMT.pct);
  const inCards = base.filter(m => visuels.some(v => v.type === 'card' && v.y.kind === 'measure' && v.y.m === m));
  base = [...inCards, ...base.filter(m => !inCards.includes(m))].slice(0, 2);
  if (!base.length) {
    const nc = T[CAL.fact].columns.find(c => c.type === 'number' && !/(^|_)(id|code|num|numero|no)($|_)/i.test(c.name));
    if (nc) { const bm = addM('Total ' + nc.name.replace(/_/g, ' '), `SUM(${dcol(CAL.fact, nc.name)})`, /EUR/.test(nc.name) ? FMT.euro : FMT.nombre); if (bm) base = [bm]; }
  }
  base.forEach(m => {
    const f = m.pbiFormat || m.format, e = { m };
    e.ytd = addM(`${m.name} YTD`, `TOTALYTD(${ref(m.name)}, 'Calendrier'[Date])`, f);
    if (CAL.years >= 2) {
      e.n1 = addM(`${m.name} N-1`, `CALCULATE(${ref(m.name)}, SAMEPERIODLASTYEAR('Calendrier'[Date]))`, f);
      if (e.n1) e.var = addM(`Var ${m.name} vs N-1`, `IF(ISBLANK(${ref(e.n1.name)}), BLANK(), DIVIDE(${ref(m.name)} - ${ref(e.n1.name)}, ABS(${ref(e.n1.name)})))`, '0.0%');
    }
    CAL.series.push(e);
  });
  const calCol = (col, type) => ({ kind: 'col', table: 'Calendrier', col, type });
  const per = CAL.months > 36 ? 'Annee_Trimestre' : 'Annee_Mois', perLbl = CAL.months > 36 ? 'trimestrielle' : 'mensuelle';
  // Courbes : regroupement mensuel via le calendrier ; filtre : par année
  visuels.forEach(v => {
    if (v.type === 'line' && v.x.type === 'date' && homeOf(v.y) === CAL.fact) v.xPbi = calCol(per, 'text');
    if (v.type === 'slicer' && v.x.type === 'date') v.x = calCol('Annee', 'text');
  });
  const mm = m => ({ kind: 'measure', m });
  const evo = [];
  CAL.series.forEach((e, i) => {
    if (i === 0) [e.m, e.ytd, e.n1, e.var].filter(Boolean).forEach(m => evo.push({ type: 'card', titre: m.name, y: mm(m), agg: 'sum' }));
    evo.push({ type: 'line', titre: `Évolution ${perLbl} : ${e.m.name}${e.n1 ? ' comparée à N-1' : ''}`, x: calCol(per, 'text'), y: mm(e.m), ys: [mm(e.m), e.n1 && mm(e.n1)].filter(Boolean), agg: 'sum' });
    if (i === 0 && e.var) evo.push({ type: 'column', titre: `Variation ${perLbl} vs N-1 : ${e.m.name}`, x: calCol(per, 'text'), y: mm(e.var), agg: 'sum', signed: true, noWaterfall: true, sortX: true });
    if (i === 0 && CAL.years >= 2) evo.push({ type: 'column', titre: `${e.m.name} par année`, x: calCol('Annee', 'text'), y: mm(e.m), agg: 'sum', noWaterfall: true, sortX: true });
  });
  CAL.evo = evo;
  notes.push(`Table de dates « Calendrier » créée (${CAL.y1}–${CAL.y2}) et reliée à ${CAL.fact}[${CAL.col}] : cumuls YTD${CAL.years >= 2 ? ' et comparaisons N-1' : ''} disponibles.`);
}
function calendarTmdl(c) {
  const col = (name, dt, extra = '') => `\tcolumn ${name}\n\t\tdataType: ${dt}\n${extra}\t\tlineageTag: ${uuid()}\n\t\tsummarizeBy: none\n\t\tsourceColumn: ${name}\n\n\t\tannotation SummarizationSetBy = Automatic\n\n`;
  return `table Calendrier\n\tlineageTag: ${uuid()}\n\tdataCategory: Time\n\n`
    + col('Date', 'dateTime', '\t\tisKey\n\t\tformatString: Short Date\n').replace('annotation SummarizationSetBy = Automatic\n\n', 'annotation SummarizationSetBy = Automatic\n\n\t\tannotation UnderlyingDateTimeDataType = Date\n\n')
    + col('Annee', 'string') + col('Trimestre', 'string') + col('Mois_num', 'int64') + col('Annee_Mois', 'string') + col('Annee_Trimestre', 'string')
    + `\tpartition Calendrier = m\n\t\tmode: import\n\t\tsource =\n\t\t\t\tlet\n`
    + `\t\t\t\t    Debut = #date(${c.y1}, 1, 1),\n\t\t\t\t    Fin = #date(${c.y2}, 12, 31),\n`
    + `\t\t\t\t    Dates = List.Dates(Debut, Duration.Days(Fin - Debut) + 1, #duration(1, 0, 0, 0)),\n`
    + `\t\t\t\t    T0 = Table.FromList(Dates, Splitter.SplitByNothing(), {"Date"}),\n`
    + `\t\t\t\t    T1 = Table.TransformColumnTypes(T0, {{"Date", type date}}),\n`
    + `\t\t\t\t    T2 = Table.AddColumn(T1, "Annee", each Text.From(Date.Year([Date])), type text),\n`
    + `\t\t\t\t    T3 = Table.AddColumn(T2, "Trimestre", each "T" & Text.From(Date.QuarterOfYear([Date])), type text),\n`
    + `\t\t\t\t    T4 = Table.AddColumn(T3, "Mois_num", each Date.Month([Date]), Int64.Type),\n`
    + `\t\t\t\t    T5 = Table.AddColumn(T4, "Annee_Mois", each Date.ToText([Date], "yyyy-MM"), type text),\n`
    + `\t\t\t\t    T6 = Table.AddColumn(T5, "Annee_Trimestre", each Text.From(Date.Year([Date])) & "-T" & Text.From(Date.QuarterOfYear([Date])), type text)\n`
    + `\t\t\t\tin\n\t\t\t\t    T6\n\n\tannotation PBI_ResultType = Table\n\n`;
}

// --- 8. Fichiers du projet ---
const files = {};
const put = (p, o) => { files[p] = typeof o === 'string' ? o : JSON.stringify(o, null, 2); };
const R = `${NOM}.Report`, S = `${NOM}.SemanticModel`, P = `${R}/definition/pages`;
const p1 = hex(20), p2 = hex(20), p3 = hex(20);
const pageJson = (name, displayName) => ({ $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json', name, displayName, displayOption: 'FitToPage', height: H, width: W });
// Pages : vue d'ensemble -> analyse détaillée -> évolution (si dates)
const chartsV = visuels.filter(v => !['card', 'slicer', 'table'].includes(v.type)), cardsV = visuels.filter(v => v.type === 'card'), slicerV = visuels.filter(v => v.type === 'slicer'), tablesV = visuels.filter(v => v.type === 'table');
const pageDefs = [];
if (chartsV.length > 2 || (chartsV.length && tablesV.length)) {
  pageDefs.push(["Vue d'ensemble", [...cardsV, ...slicerV, ...chartsV.slice(0, 2)]]);
  const rest = [...chartsV.slice(2), ...tablesV], nP = Math.ceil(rest.length / 4);
  for (let i = 0; i < nP; i++) pageDefs.push([nP > 1 ? `Analyse détaillée (${i + 1}/${nP})` : 'Analyse détaillée', [...slicerV, ...rest.slice(i * 4, i * 4 + 4)]]);
} else pageDefs.push([String(plan.titre_rapport || 'Tableau de bord').slice(0, 60), visuels]);
if (CAL && CAL.evo && CAL.evo.length) pageDefs.push(['Évolution', [...slicerV, ...CAL.evo]]);
const pageIds = pageDefs.map(() => hex(20));
pageDefs.forEach(([title, list], i) => {
  put(`${P}/${pageIds[i]}/page.json`, pageJson(pageIds[i], title));
  layout(list).forEach(([v, pos], z) => { const vj = visualJson(v, pos, z); put(`${P}/${pageIds[i]}/visuals/${vj.name}/visual.json`, vj.json); });
});
put(`${P}/${p2}/page.json`, pageJson(p2, 'Analyse IA'));
const va = visualJson({ type: 'table', titre: 'Analyse rédigée par Gemini', colonnes: ['Ordre', 'Type', 'Detail'].map(c => ({ kind: 'col', table: 'Analyse_IA', col: c })) }, { x: M, y: M, width: W - 2 * M, height: H - 2 * M }, 0);
put(`${P}/${p2}/visuals/${va.name}/visual.json`, va.json);
put(`${P}/${p3}/page.json`, pageJson(p3, 'Qualité des données'));
const vq = visualJson({ type: 'table', titre: 'Contrôles automatiques de qualité', colonnes: ['Table', 'Controle', 'Colonne', 'Nombre', 'Gravite', 'Signification', 'Detail'].map(c => ({ kind: 'col', table: 'Qualite_Donnees', col: c })) }, { x: M, y: M, width: W - 2 * M, height: H - 2 * M }, 0);
put(`${P}/${p3}/visuals/${vq.name}/visual.json`, vq.json);
put(`${P}/pages.json`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json', pageOrder: [...pageIds, p2, p3], activePageName: pageIds[0] });
put(`${R}/definition/version.json`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/versionMetadata/1.0.0/schema.json', version: '2.0.0' });
put(`${R}/definition/report.json`, {
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/report/3.3.0/schema.json',
  themeCollection: { baseTheme: { name: THEME_NAME, reportVersionAtImport: { visual: '2.12.0', report: '3.4.0', page: '2.3.1' }, type: 'SharedResources' }, customTheme: { name: 'Theme_IA.json', reportVersionAtImport: { visual: '2.12.0', report: '3.4.0', page: '2.3.1' }, type: 'RegisteredResources' } },
  objects: { outspacePane: [{ properties: { expanded: { expr: { Literal: { Value: 'false' } } } } }] },
  resourcePackages: [{ name: 'SharedResources', type: 'SharedResources', items: [{ name: THEME_NAME, path: `BaseThemes/${THEME_NAME}.json`, type: 'BaseTheme' }] }, { name: 'RegisteredResources', type: 'RegisteredResources', items: [{ name: 'Theme_IA.json', path: 'Theme_IA.json', type: 'CustomTheme' }] }],
  settings: { useStylableVisualContainerHeader: true, exportDataMode: 'AllowSummarized', defaultDrillFilterOtherVisuals: true, allowChangeFilterTypes: true, useEnhancedTooltips: true, useDefaultAggregateDisplayName: true }
});
put(`${R}/StaticResources/SharedResources/BaseThemes/${THEME_NAME}.json`, THEME);
// Thème personnalisé : bleu marine / bleu ciel
put(`${R}/StaticResources/RegisteredResources/Theme_IA.json`, JSON.stringify({ name: 'Theme IA', dataColors: (ctx.theme && ctx.theme.palette) || ['#1F3864', '#5B9BD5', '#2E75B6', '#9DC3E6', '#203864', '#BDD7EE', '#4472C4', '#8EA9DB', '#002060', '#DEEBF7'], foreground: '#262626', tableAccent: (ctx.theme && ctx.theme.principale) || '#1F3864' }));
put(`${R}/definition.pbir`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json', version: '4.0', datasetReference: { byPath: { path: `../${S}` } } });
put(`${R}/.platform`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json', metadata: { type: 'Report', displayName: NOM }, config: { version: '2.0', logicalId: uuid() } });
put(`${S}/.platform`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/gitIntegration/platformProperties/2.0.0/schema.json', metadata: { type: 'SemanticModel', displayName: NOM }, config: { version: '2.0', logicalId: uuid() } });
put(`${S}/definition.pbism`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json', version: '4.2', settings: {} });
put(`${S}/definition/database.tmdl`, 'database\n\tcompatibilityLevel: 1606\n\n');
const allTables = [...tables.map(t => t.name), ...(CAL ? ['Calendrier'] : []), 'Analyse_IA', 'Qualite_Donnees'];
put(`${S}/definition/model.tmdl`, `model Model\n\tculture: en-US\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n\tsourceQueryCulture: fr-FR\n\tdataAccessOptions\n\t\tlegacyRedirects\n\t\treturnErrorValuesAsNull\n\nannotation __PBI_TimeIntelligenceEnabled = 0\n\nannotation PBI_QueryOrder = ${JSON.stringify(allTables)}\n\nannotation PBI_ProTooling = ["DevMode"]\n\n${allTables.map(t => `ref table ${q(t)}`).join('\n')}\n\nref cultureInfo en-US\n\n`);
put(`${S}/definition/cultures/en-US.tmdl`, 'cultureInfo en-US\n\n');
const allRel = [...relations, ...(CAL ? [{ from: CAL.fact, fromCol: CAL.col, to: 'Calendrier', toCol: 'Date' }] : [])];
if (CAL) put(`${S}/definition/tables/Calendrier.tmdl`, calendarTmdl(CAL));
if (allRel.length) put(`${S}/definition/relationships.tmdl`, allRel.map(r => `relationship ${uuid()}\n\tfromColumn: ${q(r.from)}.${q(r.fromCol)}\n\ttoColumn: ${q(r.to)}.${q(r.toCol)}\n\n`).join(''));
tables.forEach((t, i) => put(`${S}/definition/tables/${t.name}.tmdl`, tableTmdl(t.name, t.columns, t.rows, [...measures.filter(m => m.table === t.name), ...calMeasures.filter(m => m.table === t.name), ...cfMeasures.filter(m => m.table === t.name)])));
const qRows = (src.qualite || []).length ? src.qualite.map(x => [x.table, x.controle, x.colonne, x.nombre, x.part_pct, x.gravite, x.detail, x.signification]) : [['(toutes)', 'Aucune anomalie détectée', '', 0, 0, '', 'Les contrôles automatiques n\'ont rien relevé', '']];
put(`${S}/definition/tables/Qualite_Donnees.tmdl`, tableTmdl('Qualite_Donnees', [{ name: 'Table', type: 'text' }, { name: 'Controle', type: 'text' }, { name: 'Colonne', type: 'text' }, { name: 'Nombre', type: 'number', noSum: true, int: true }, { name: 'Part_pct', type: 'number', noSum: true }, { name: 'Gravite', type: 'text' }, { name: 'Detail', type: 'text' }, { name: 'Signification', type: 'text' }], qRows, cfMeasures.filter(m => m.table === 'Qualite_Donnees')));
put(`${S}/definition/tables/Analyse_IA.tmdl`, tableTmdl('Analyse_IA', [{ name: 'Ordre', type: 'number', noSum: true }, { name: 'Type', type: 'text' }, { name: 'Detail', type: 'text' }], analyse));
put(`${NOM}.pbip`, { $schema: 'https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json', version: '1.0', artifacts: [{ report: { path: R } }], settings: { enableAutoRecovery: true } });

// --- 9. Sortie ---
const binary = {};
Object.entries(files).forEach(([path, content], i) => { binary['f' + i] = { data: Buffer.from(content, 'utf8').toString('base64'), mimeType: 'application/octet-stream', fileName: path }; });
return [{ json: { facts, promptRedaction, titre: plan.titre_rapport, tables: tables.map(t => `${t.name} (${t.rows.length} lignes)`), liens: relations.map(r => `${r.from}.${r.fromCol} -> ${r.to}.${r.toCol}`), mesures: measures.map(m => `${m.name} = ${m.dax}`), visuels: visuels.map(v => `${v.type} : ${v.titre}`), controles: notes, fichiers: Object.keys(binary).join(',') }, binary }];
