import { createPageLoadDiagnostics } from './page-load-diagnostics.js';
import { createBoardRenderScheduler } from './board-render-scheduler.js';
import { createFlowSceneCache } from './flow-scene-cache.js';
import { getThoughtMountDiff } from './thought-mount-projection.js';
import {
  buildHierarchyComponents,
  magnetMetaFromParents,
  normalizeMagnetParents,
  wouldCreateHierarchyCycle,
} from './magnet-hierarchy.js';
import { createMagnetPhysics } from './magnet-physics.js';
import {
  getConnectionActionState,
  renderConnectionActionButton,
} from './connection-action-button.js';
import {
  KnowledgeKind,
  getKnowledgeKindLabel,
  getKnowledgeKindPlaceholder,
  getThoughtKnowledgeKind,
  setThoughtKnowledgeKind,
} from './knowledge-kinds.js';
import {
  createKnowledgeKindPicker,
  renderKnowledgeKindTrigger,
} from './knowledge-kind-picker.js';
import { createThoughtEditor } from './thought-editor.js';
import { createLinkFields } from './link-fields.js';
import { renderThoughtTextLinks } from './thought-text-links.js';
import { renderWebResourceLinks } from './web-resource-link.js';
import {
  createThoughtContentPatch,
  createThoughtDraft,
  getThoughtCardPreviewText,
  getThoughtPresentation,
  getThoughtSearchText,
  isThoughtResolved,
  normalizeHttpUrl,
  validateThoughtDraft,
} from './thought-content.js';
import {
  MAX_CONNECTIONS_PER_THOUGHT,
  buildConnectionIndex,
  detachIncomingConnections,
  flattenConnections,
  getOutgoingConnections,
  reconcileConnections,
} from './connections.js';
import { createConnectionRenderer } from './connection-renderer.js';
import { buildRenderableConnections } from './connection-render-state.js';
import { findConnectionSearchResults } from './connection-search.js';
import { createConnectionMapDraft } from './connection-map-draft.js';
import { createConnectionMapView } from './connection-map-view.js';
import { createBoardPlacementView } from './board-placement-view.js';
import { createBoardMutationService } from './board-mutation-service.js';
import { matchesThoughtSearch } from './thought-search.js';
import { getSpatialLinkSuggestions } from './spatial-link-suggestions.js';
import {
  createThoughtConnectionsList,
  getThoughtConnectionActionState,
} from './thought-connections-list.js';
import { createSpatialNavigationHistory } from './spatial-navigation-history.js';
import { createCanvasMinimap } from './canvas-minimap.js';
import { calculateBoardUsableRect } from './board-viewport-layout.js';
import { calculateBoardGraphLayout } from './board-graph-layout.js';
import {
  getCanvasPlacement,
  getCanvasPlacementIds,
  hasCanvasPlacement,
  normalizeCanvasMeta,
  withoutCanvasPlacement,
  withCanvasPlacement,
} from './canvas-placements.js';
import {
  DEFAULT_BOARD_GEOMETRY,
  BOARD_INSERTION_GAP,
  applyBoardGeometryCss,
  normalizeBoardGeometry,
} from './board-geometry.js';
import { planBoardInsertion } from './board-insertion.js';
import {
  getMissingBoardConnections,
  getMissingBoardConnectionIds,
  planBoardConnectionExpansion,
} from './board-connection-expansion.js';
import { createBoardConnectionsPopover } from './board-connections-popover.js';
import { createBoardPlacementActionButton } from './board-placement-action.js';
import { createOverflowTextPreview } from './overflow-text-preview.js';
import { createSidePanelGroup } from './side-panel.js';
import {
  createEdgeHoverControl,
  createElementRightEdgeResolver,
  createViewportLeftEdgeResolver,
} from './edge-hover-control.js';
import { createHistoryEdgeNavigation } from './history-edge-navigation.js';
import {
  clientPointToBoardWorld,
  clientRectToBoardWorldBounds,
  getManualBoardDragPosition,
  getBoardSpawnGap,
  zoomBoardCameraAtClientPoint,
} from './board-coordinate-space.js';
import {
  BoardSelectionGestureIntent,
  BoardSelectionGesturePhase,
  BoardSelectionTool,
  activateBoardSelectionGesture,
  boardSelectionUsesTool,
  boardSelectionRectangle,
  boardSelectionGesturePassedThreshold,
  boardSelectionGestureCanBecomeMarquee,
  captureBoardSelectionOrigins,
  clearBoardSelectionSession,
  createBoardSelectionGesture,
  ensureBoardSelectionSession,
  removeBoardSelectionSessionId,
  resolveBoardSelectionGestureIntent,
  selectBoardCardsInRectangle,
  setBoardSelectionSessionIds,
  setBoardSelectionTool,
  toggleBoardSelectionSessionId,
  translateBoardSelectionOrigins,
} from './board-selection.js';
import { buildBoardSelectionText } from './board-selection-export.js';
import {
  BoardPlacementOperation,
  BoardPlacementTargetKind,
  buildBoardPlacementBatchChanges,
  buildBoardPlacementUndoBatchChanges,
  createBoardPlacementSession,
  planBoardPlacementCommit,
  resolveBoardPlacementTarget,
  setBoardPlacementTarget,
  updateBoardPlacementDraft,
} from './board-placement-session.js';
import { suggestBoardPlacementDraft } from './board-placement-layout.js';
import {
  getSpatialPlacement,
  withSpatialPlacement,
  withoutSpatialPlacement,
} from './spatial-placements.js';
import {
  getAnchor,
  hasAnchor,
  withAnchor,
  withoutAnchor,
} from './anchors.js';
import {
  DEFAULT_SPACE_ID,
  SpaceId,
  getBoardSpaces,
  getSpace,
  getSpaces,
  getSpaceCapabilities,
  getThoughtSpaceId,
  isCanvasSpace,
  isFlowSpace,
  isSpaceId,
  isSpatialSpace,
  isThoughtAvailableInSpace,
  normalizeBoardSpaces,
  setBoardSpaces,
} from './spaces.js';
import {
  WorkspaceFilter,
  boardsForWorkspace,
  isWorkspaceFilterAvailable,
  normalizeWorkspaceRecords,
  workspaceBoardCount,
  workspaceFilterForBoard,
  workspaceFilterLabel,
  workspaceForBoard,
} from './workspace-catalog.js';
import {
  createLegacyBoardRankMap,
  effectiveBoardRank,
  nextBoardRank,
  rankBetween,
  sortBoardsByCatalogRank,
  withBoardCatalogRank,
} from './board-catalog-order.js';
import { createBoardReorderController } from './board-reorder-controller.js';
import {
  addRecentBoardId,
  isBoardFavorite,
  loadRecentBoardIds,
  normalizeRecentBoardIds,
  saveRecentBoardIds,
  withBoardFavorite,
} from './board-navigation-preferences.js';
import {
  createBoardFavoriteButton,
  createBoardSwitcher,
} from './board-switcher.js';
import { deriveAppChromeState } from './app-chrome-state.js';
import {
  buildSpaceUrl,
  readSpaceIdFromSearch,
  resolveSpaceId,
} from './space-navigation.js';
import {
  applyThoughtPatch,
  diffMetaPatch,
  isPausedBoardPlacementOnlyOperation,
  mergeMetaPatch,
  mergeThoughtPatches,
  metaPatchFromThought,
} from './sync-operations.js';
import {
  ThemeMode,
  normalizeThemeMode,
  resolveTheme,
} from './theme.js';
import {
  SpatialLayoutMode,
  getSpatialLayoutLabel,
  isSpatialLandscapeMode,
  normalizeSpatialLayoutMode,
} from './spatial-layout-mode.js';
import { SpatialGraphTransitionKind } from './spatial-graph-transition.js';
import {
  SpatialScopeMode,
  applySpatialScope,
  createAllSpatialScope,
  createContextSpatialScope,
  getSpatialScopeIds,
} from './spatial-scope.js';
import {
  buildBearerHeaders,
  parseIdentityResponse,
  parseRefreshResponse,
  parseSsoFragment,
  parseTokenSession,
} from './browser-session.js';
import {
  getTelegramMenuLabel,
  isTrustedTelegramConnectUrl,
  normalizeTelegramConnection,
  shouldRefreshTelegramConnection,
} from './telegram-settings.js';
import { MAX_THOUGHTS } from './app-limits.js';
import {
  buildThoughtListPath,
  normalizeThoughtListResponse,
} from './thought-list-api.js';
import { parseThoughtSyncReceipt } from './thought-sync-api.js';
import {
  HistoryPaginationState,
  getHistoryPaginationState,
  shouldObserveHistoryPagination,
} from './history-pagination.js';
import {
  createHistoryFilters,
  matchesHistoryFilters,
} from './history-filters.js';
import { createHistoryFilterControls } from './history-filter-controls.js';
import { createKnowledgeOverview } from './knowledge-overview.js';
import {
  removeLegacyAccountSnapshot,
  shouldPersistThoughtSnapshot,
} from './thought-storage-policy.js';

const pageLoadDiagnostics = createPageLoadDiagnostics();
pageLoadDiagnostics.mark('module:evaluated');

function pageLoadErrorDetails(error) {
  return {
    errorName: error instanceof Error ? error.name : 'UnknownError',
    errorStatus: Number.isInteger(error?.status) ? error.status : null,
    errorMessage: error instanceof Error ? error.message : String(error),
  };
}

const STORAGE_KEY = 'flying-thoughts:v1';
const AUTH_STORAGE_KEY = 'flying-thoughts:auth:v1';
const REFRESH_TOKEN_STORAGE_KEY = 'flying-thoughts:refresh-token:v1';
const LAST_SPACE_STORAGE_PREFIX = 'flying-thoughts:last-space:v2:';
const CANVAS_CAMERA_STORAGE_PREFIX = 'flying-thoughts:canvas-camera:v1:';
const SPATIAL_CAMERA_STORAGE_PREFIX = 'flying-thoughts:spatial-camera:v3:';
const SPATIAL_LAYOUT_STORAGE_PREFIX = 'flying-thoughts:spatial-layout:v3:';
const SPATIAL_LAYOUT_MODE_STORAGE_KEY = 'flying-thoughts:spatial-layout-mode:v2';
const LEGACY_SPATIAL_LAYOUT_MODE_STORAGE_KEY = 'flying-thoughts:spatial-layout-mode:v1';
const PENDING_SYNC_STORAGE_PREFIX = 'flying-thoughts:pending-sync:v1:';
const LEGACY_OUTBOX_STORAGE_PREFIX = 'flying-thoughts:outbox:v1:';
const OUTBOX_STORAGE_PREFIX = 'flying-thoughts:outbox:v2:';
const QUARANTINED_OUTBOX_STORAGE_PREFIX = 'flying-thoughts:outbox-quarantine:v1:';
const THEME_STORAGE_KEY = 'flying-thoughts:theme:v1';
const MAX_THOUGHT_TEXT_LENGTH = 2000;
const THOUGHT_TEXT_WARNING_THRESHOLD = 1700;
const INITIAL_THOUGHT_PAGE_SIZE = 50;
const BACKGROUND_THOUGHT_PAGE_SIZE = 1000;
const BACKGROUND_THOUGHT_MERGE_BATCH_SIZE = 50;
const HISTORY_PAGE_SIZE = 50;
const CONNECTION_SEARCH_PAGE_SIZE = 30;
const CONNECTION_MAP_INITIAL_DEPTH = 2;
const PANEL_SEARCH_DEBOUNCE_MS = 250;
const BOARD_ARRANGE_ACTION_VISIBLE = false;
const RESERVED_BOTTOM_SPACE = 0;
const MIN_VISIBLE_THOUGHTS = 4;
const MAX_VISIBLE_THOUGHTS = 30;
const TARGET_VISIBLE_DENSITY = 0.35;
const RESPAWN_DELAY_MIN = 800;
const RESPAWN_DELAY_MAX = 1400;
const SPAWN_MARGIN = 20;
const REDUCED_MOTION_TIME_SCALE = 0.25;
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
const sidePanelPaletteQuery = window.matchMedia('(min-width: 900px)');
const edgeControlQuery = window.matchMedia(
  '(min-width: 900px) and (hover: hover) and (pointer: fine)',
);
const MIN_CANVAS_SCALE = 0.3;
const MAX_CANVAS_SCALE = 1;
const CANVAS_SPAWN_MARGIN = 20;
const CANVAS_SPAWN_MAX_RINGS = 8;
const LOCAL_API_URL = 'http://127.0.0.1:8001/api/v1';
const PRODUCTION_API_URL = 'https://mxllwords.pythonanywhere.com/api/v1';
const CONFIGURED_API_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/$/, '');
const API_URL = CONFIGURED_API_URL || (
  ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? LOCAL_API_URL
    : PRODUCTION_API_URL
);
const refreshIconSvg = `
  <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path d="M15.25 7.25A5.5 5.5 0 1 0 16 10" />
    <path d="M15.25 4.75v2.75h-2.75" />
  </svg>
`;

const canvas = document.querySelector('#canvas');
const boardViewport = document.querySelector('#board-viewport');
const canvasWorld = document.querySelector('#canvas-world');
const navigationHud = document.querySelector('#navigation-hud');
const boardMinimapCanvas = document.querySelector('#board-minimap-canvas');
const boardTools = document.querySelector('#board-tools');
const boardSelectButton = document.querySelector('#board-select-button');
const boardArrangeButton = document.querySelector('#board-arrange-button');
const boardSelectionMarqueeElement = document.querySelector('#board-selection-marquee');
const boardActionToast = document.querySelector('#board-action-toast');
const boardActionToastMessage = document.querySelector('#board-action-message');
const boardActionView = document.querySelector('#board-action-view');
const boardActionUndo = document.querySelector('#board-action-undo');
const boardConnectionsPopoverElement = document.querySelector('#board-connections-popover');
const boardConnectionsList = document.querySelector('#board-connections-list');
const boardConnectionsCount = document.querySelector('#board-connections-count');
const boardConnectionsAddAll = document.querySelector('#board-connections-add-all');
const spatialWorld = document.querySelector('#spatial-world');
const spatialOrbitButton = document.querySelector('#spatial-orbit');
let spatialOrbitActive = false;
const spatialFitButton = document.querySelector('#spatial-fit');
const spatialFocusButton = document.querySelector('#spatial-focus');
const spatialBackButton = document.querySelector('#spatial-back');
const spatialContextButton = document.querySelector('#spatial-context');
const spatialScopeStatus = document.querySelector('#spatial-scope-status');
const spatialScopeSummary = document.querySelector('#spatial-scope-summary');
const spatialShowAll = document.querySelector('#spatial-show-all');
const spatialLayoutButton = document.querySelector('#spatial-layout');
const spatialLayoutMenu = document.querySelector('#spatial-layout-menu');
const spatialLayoutOptions = [...spatialLayoutMenu.querySelectorAll('[data-spatial-layout]')];
const spatialHelp = document.querySelector('#spatial-help');
const spatialResetButton = document.querySelector('#spatial-reset');
const thoughtInspectorStack = document.querySelector('#thought-inspector-stack');
const spatialInspector = document.querySelector('#spatial-inspector');
const spatialInspectorKind = document.querySelector('#spatial-inspector-kind');
const spatialInspectorKindLabel = document.querySelector('#spatial-inspector-kind-label');
const spatialInspectorText = document.querySelector('#spatial-inspector-text');
const spatialInspectorResources = document.querySelector('#spatial-inspector-resources');
const thoughtInspectorConnections = document.querySelector('#thought-inspector-connections');
const thoughtInspectorConnectionsToggle = document.querySelector('#thought-inspector-connections-toggle');
const thoughtInspectorConnectionsCount = document.querySelector('#thought-inspector-connections-count');
const thoughtInspectorConnectionList = document.querySelector('#thought-inspector-connection-list');
const spatialInspectorSuggestions = document.querySelector('#spatial-inspector-suggestions');
const spatialInspectorSuggestionList = document.querySelector('#spatial-inspector-suggestion-list');
const spatialInspectorClose = document.querySelector('#spatial-inspector-close');
const spatialInspectorEdit = document.querySelector('#spatial-inspector-edit');
const spatialInspectorConnect = document.querySelector('#spatial-inspector-connect');
const spatialInspectorPin = document.querySelector('#spatial-inspector-pin');
const spatialInspectorAddRelated = document.querySelector('#spatial-inspector-add-related');
const spatialInspectorMore = document.querySelector('#spatial-inspector-more');
const spatialInspectorMenu = document.querySelector('#spatial-inspector-menu');
const spatialInspectorAnchor = document.querySelector('#spatial-inspector-anchor');
const spatialInspectorOpenMap = document.querySelector('#spatial-inspector-open-map');
const spatialInspectorRemoveBoard = document.querySelector('#spatial-inspector-remove-board');
const spatialInspectorCopyId = document.querySelector('#spatial-inspector-copy-id');
const spatialInspectorDelete = document.querySelector('#spatial-inspector-delete');
const deleteThoughtDialog = document.querySelector('#delete-thought-dialog');
const deleteThoughtMessage = document.querySelector('#delete-thought-message');
const deleteThoughtCancel = document.querySelector('#delete-thought-cancel');
const deleteThoughtConfirm = document.querySelector('#delete-thought-confirm');
const deleteBoardDialog = document.querySelector('#delete-board-dialog');
const deleteBoardMessage = document.querySelector('#delete-board-message');
const deleteBoardError = document.querySelector('#delete-board-error');
const deleteBoardCancel = document.querySelector('#delete-board-cancel');
const deleteBoardConfirm = document.querySelector('#delete-board-confirm');
const connectionMapDialog = document.querySelector('#connection-map-dialog');
const connectionLayer = document.querySelector('#connection-layer');
const form = document.querySelector('#thought-form');
const input = document.querySelector('#thought-input');
const topToolbar = document.querySelector('#top-toolbar');
const bottomDock = document.querySelector('#bottom-dock');
const composerWrap = document.querySelector('.composer-wrap');
const composerRelation = document.querySelector('#composer-relation');
const composerRelationLabel = document.querySelector('#composer-relation-label');
const composerRelationClear = document.querySelector('#composer-relation-clear');
const knowledgePickerTrigger = document.querySelector('#knowledge-picker-trigger');
const knowledgePickerMenu = document.querySelector('#knowledge-picker-menu');
const emptyState = document.querySelector('#empty-state');
const emptyStateTitle = emptyState.querySelector('h1');
const emptyStateDescription = emptyState.querySelector('p');
const template = document.querySelector('#thought-template');
const announcer = document.querySelector('#announcer');
const historyButton = document.querySelector('#history-button');
const historyDialog = document.querySelector('#history-dialog');
const historyPanelSurface = document.querySelector('#history-panel-surface');
const historyClose = document.querySelector('#history-close');
const historyEdgeOpen = document.querySelector('#history-edge-open');
const historyEdgeDismiss = document.querySelector('#history-edge-dismiss');
const historyRefresh = document.querySelector('#history-refresh');
const historySearch = document.querySelector('#history-search');
const historyFilterTrigger = document.querySelector('#history-filter-trigger');
const historyFilterCount = document.querySelector('#history-filter-count');
const historyFilterTokens = document.querySelector('#history-filter-tokens');
const historyFilterPopover = document.querySelector('#history-filter-popover');
const historyFilterKindOptions = document.querySelector('#history-filter-kind-options');
const historyFilterAnchored = document.querySelector('#history-filter-anchored');
const historyFilterResolved = document.querySelector('#history-filter-resolved');
const historyFilterClear = document.querySelector('#history-filter-clear');
const historyScroll = document.querySelector('#history-scroll');
const historyList = document.querySelector('#history-list');
const historyPagination = document.querySelector('#history-pagination');
const historyPaginationSpinner = document.querySelector('#history-pagination-spinner');
const historyPaginationStatus = document.querySelector('#history-pagination-status');
const historyPaginationRetry = document.querySelector('#history-pagination-retry');
const anchorsButton = document.querySelector('#anchors-button');
const anchorsDialog = document.querySelector('#anchors-dialog');
const anchorsClose = document.querySelector('#anchors-close');
const anchorsCollapseRail = document.querySelector('#anchors-collapse-rail');
const anchorsList = document.querySelector('#anchors-list');
const spacesButton = document.querySelector('#spaces-button');
const boardQuickNav = document.querySelector('#board-quick-nav');
const boardCatalogButton = document.querySelector('#board-catalog-button');
const boardSpatialButton = document.querySelector('#board-spatial-button');
const boardContext = document.querySelector('#board-context');
const boardContextWorkspace = document.querySelector('#board-context-workspace');
const boardContextDivider = document.querySelector('#board-context-divider');
const boardContextTitle = document.querySelector('#board-context-title');
const canvasControls = document.querySelector('#canvas-controls');
const canvasZoomIn = document.querySelector('#canvas-zoom-in');
const canvasZoomOut = document.querySelector('#canvas-zoom-out');
const canvasResetZoom = document.querySelector('#canvas-reset-zoom');
const spacesOverview = document.querySelector('#spaces-overview');
const spacesClose = document.querySelector('#spaces-close');
const spacesGrid = document.querySelector('#spaces-grid');
const accountMenu = document.querySelector('#account-menu');
const accountTrigger = document.querySelector('#account-trigger');
const accountTriggerLabel = document.querySelector('#account-trigger-label');
const accountAvatar = document.querySelector('#account-avatar');
const accountChevron = document.querySelector('#account-chevron');
const accountPopover = document.querySelector('#account-popover');
const accountMenuView = document.querySelector('#account-menu-view');
const accountAuthenticatedContent = document.querySelector('#account-authenticated-content');
const accountMenuAvatar = document.querySelector('#account-menu-avatar');
const accountEmail = document.querySelector('#account-email');
const knowledgeOverviewRoot = document.querySelector('#knowledge-overview');
const knowledgeOverviewOpen = document.querySelector('#knowledge-overview-open');
const telegramSettingsMenuItem = document.querySelector('#telegram-settings');
const switchAccountMenuItem = document.querySelector('#switch-account');
const signOutMenuItem = document.querySelector('#sign-out');
const appearancePicker = document.querySelector('#appearance-picker');
const appearanceOptions = [
  ...appearancePicker.querySelectorAll('[data-theme-value]'),
];
const telegramSettingsDialog = document.querySelector('#telegram-settings-dialog');
const telegramSettingsClose = document.querySelector('#telegram-settings-close');
const telegramSettingsStatus = document.querySelector('#telegram-settings-status');
const telegramSettingsStatusLabel = document.querySelector('#telegram-settings-status-label');
const telegramSettingsDescription = document.querySelector('#telegram-settings-description');
const telegramSettingsError = document.querySelector('#telegram-settings-error');
const telegramConnect = document.querySelector('#telegram-connect');
const telegramCheckStatus = document.querySelector('#telegram-check-status');
const telegramDisconnect = document.querySelector('#telegram-disconnect');
const selectionToolbar = document.querySelector('#selection-toolbar');
const selectionCount = document.querySelector('#selection-count');
const selectionCancel = document.querySelector('#selection-cancel');
const selectionCopy = document.querySelector('#selection-copy');
const selectionDone = document.querySelector('#selection-done');
const selectionPlace = document.querySelector('#selection-place');
const boardPlacementMenu = document.querySelector('#board-placement-menu');
const boardPlacementAdd = document.querySelector('#board-placement-add');
const boardPlacementMove = document.querySelector('#board-placement-move');
const boardPlacementDialog = document.querySelector('#board-placement-dialog');
const connectionSearchTrigger = document.querySelector('#connection-search-trigger');
const connectionSearchPanel = document.querySelector('#connection-search-panel');
const connectionSearchClose = document.querySelector('#connection-search-close');
const connectionSearchRefresh = document.querySelector('#connection-search-refresh');
const connectionSearchInput = document.querySelector('#connection-search-input');
const connectionSearchResults = document.querySelector('#connection-search-results');
const connectionSearchLoadMore = document.querySelector('#connection-search-load-more');
const thoughtFocusDialog = document.querySelector('#thought-focus-dialog');
const thoughtFocusForm = document.querySelector('#thought-focus-form');
const thoughtFocusEditor = document.querySelector('#thought-focus-editor');
const thoughtFocusCount = document.querySelector('#thought-focus-count');
const thoughtFocusKind = document.querySelector('#thought-focus-kind');
const thoughtFocusResolve = document.querySelector('#thought-focus-resolve');
const thoughtFocusDiscard = document.querySelector('#thought-focus-discard');
const linkFieldsTemplate = document.querySelector('#link-fields-template');
const linkItemTemplate = document.querySelector('#link-item-template');
const composerLinkFieldsRoot = document.querySelector('#composer-link-fields');
const composerLinkListHost = document.querySelector('#composer-link-list-host');
const composerLinkTriggerHost = document.querySelector('#composer-link-trigger-host');
const thoughtFocusLinkFieldsRoot = document.querySelector('#thought-focus-link-fields');
const connectionMapCreateLinkFieldsRoot = document.querySelector(
  '#connection-map-create-link-fields',
);

let auth = null;
let accessToken = null;
let refreshToken = localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
let refreshInFlight = null;
let sessionValidated = false;
let applicationReady = false;
let flowAnimationFrameId = null;
let legacyOutboxQuarantined = false;
let thoughts = loadStoredThoughts(STORAGE_KEY);
let thoughtsById = new Map(thoughts.map((thought) => [thought.id, thought]));
const mountedThoughtsById = new Map();
pageLoadDiagnostics.mark('cache:guest-read', { thoughtCount: thoughts.length });
let syncPending = false;
let syncInFlight = false;
let serverStateReady = true;
let syncOperationId = 0;
let manualRefreshInFlight = null;
let manualRefreshStatus = 'idle';
let manualRefreshTimer = null;
let telegramAccountConnected = null;
let telegramSettingsView = 'idle';
let telegramSettingsErrorMessage = '';
let telegramSettingsConnectUrl = null;
let telegramSettingsRequest = null;
let telegramSettingsActionInFlight = false;
let serverThoughtsNextCursor = null;
let serverThoughtsRequestId = 0;
let historyThoughtIds = [];
let historyNextCursor = null;
let historyHasMore = false;
let historyLoading = false;
let historyLoadError = false;
let historyHasLoaded = false;
let historyNeedsRefresh = false;
let recentlyAddedHistoryThoughtId = null;
let historyAddedStateTimer = null;
let historyRequestId = 0;
let historySearchTimer = null;
let historyFilters = createHistoryFilters();
let historyPaginationObserver = null;
let connectionSearchThoughtIds = [];
let connectionSearchNextCursor = null;
let connectionSearchHasMore = false;
let connectionSearchLoading = false;
let connectionSearchRequestId = 0;
let connectionSearchTimer = null;
const visibilityStates = new Map();
const componentByThoughtId = new Map();
const magnetPhysics = createMagnetPhysics();
const flowScene = createFlowSceneCache(buildFlowSceneSnapshot);
let magnetComponents = [];
let cachedFlowBounds = null;
let cachedFlowVisibleTarget = null;
const DRAG_THRESHOLD_PX = 6;
let draggedThought = null;
let dragCandidate = null;
let dragOffset = { x: 0, y: 0 };
let boardSelection = null;
let boardSelectionDrag = null;
let boardSelectionGesture = null;
let boardPlacementSession = null;
let boardPlacementCommitInFlight = false;
let spacesOverviewPurpose = 'navigation';
let boardSpacePressed = false;
let canvasPan = null;
let canvasScaleAnimationId = null;
let boardArrangeAnimationFrame = null;
let boardArrangeAnimationFinish = null;
let boardArrangeInFlight = false;
let boardActionViewHandler = null;
let boardActionUndoHandler = null;
let boardActionUndoKind = null;
let boardActionToastTimer = null;
let lastTimestamp = performance.now();
let nextSpawnAt = 0;
let saveTimer;
let handlingThoughtSubmit = false;
let outboxFlushInFlight = false;
let activeOutboxOperation = null;
let outboxRetryTimer;
let outboxRetryDelay = 2000;
let syncCapabilities = null;
let syncCapabilitiesPromise = null;
let syncCompatibilityAnnounced = false;
let magnetEditor = null;
let connectionEditor = null;
let connectionMapSession = null;
let connectionMapBoardSaveInFlight = false;
let connectionSearchActiveIndex = 0;
let composerRelationTargetId = null;
let composerKnowledgeKind = KnowledgeKind.THOUGHT;
let knowledgeKindEditor = null;
let selectedThoughtId = null;
const spatialNavigationHistory = createSpatialNavigationHistory();
let spatialNavigationRequestId = 0;
let pendingThoughtDeletionId = null;
let spatialView = null;
let spatialViewPromise = null;
let themeMode = normalizeThemeMode(document.documentElement.dataset.themeMode);
let resolvedTheme = resolveTheme(themeMode, systemThemeQuery.matches);
let spatialLayoutMode = loadSpatialLayoutMode();
let spatialScope = createAllSpatialScope();
let spatialScopeVisibleCount = 0;
let viewMode = 'canvas';
let spacesOverviewReturnFocus = spacesButton;
const initiallyRequestedSpaceId = readSpaceIdFromSearch(window.location.search);
let activeSpaceId = (
  initiallyRequestedSpaceId
  && isSpaceId(initiallyRequestedSpaceId)
)
  ? initiallyRequestedSpaceId
  : DEFAULT_SPACE_ID;
let canvasCamera = loadCanvasCamera(activeSpaceId);
let boardGeometry = applyBoardGeometryCss(DEFAULT_BOARD_GEOMETRY);
let boards = [];
let workspaces = [];
let activeWorkspaceFilter = WorkspaceFilter.ALL;
let catalogMutationInFlight = false;
let catalogBoardFilter = 'all';
let recentBoardIds = [];
let recentBoardAccountId = null;
let boardSwitcher = null;
let boardReorderController = null;
let workspaceCreatorOpen = false;
let editingBoardId = null;
let boardRenameInFlight = false;
let boardRenameReturnFocus = 'actions';
let pendingBoardDeletionId = null;
let boardDeleteInFlight = false;
let activeRenderableConnections = [];

const connectionRenderer = createConnectionRenderer({
  layer: connectionLayer,
  getThoughtById,
});

const historyFilterControls = createHistoryFilterControls({
  trigger: historyFilterTrigger,
  count: historyFilterCount,
  tokens: historyFilterTokens,
  popover: historyFilterPopover,
  kindOptions: historyFilterKindOptions,
  anchoredInput: historyFilterAnchored,
  resolvedInput: historyFilterResolved,
  clearButton: historyFilterClear,
  onChange: applyHistoryFilters,
});

const thoughtConnectionsList = createThoughtConnectionsList({
  section: thoughtInspectorConnections,
  toggle: thoughtInspectorConnectionsToggle,
  list: thoughtInspectorConnectionList,
  count: thoughtInspectorConnectionsCount,
  onAction({ type, thoughtId }) {
    handleThoughtConnectionAction(type, thoughtId);
  },
});

const connectionMapView = createConnectionMapView({
  dialog: connectionMapDialog,
  onSearchSelect: selectConnectionMapSearchThought,
  onCreateThought: createConnectionMapThought,
  onCreateKind: openConnectionMapCreateKindPicker,
  onConnectionAction: handleConnectionMapAction,
  onExpandBranch: expandConnectionMapBranch,
  onHideThought: hideConnectionMapThought,
  onFinishConnectionEditing: finishConnectionMapEditing,
  onQueryChange: changeConnectionMapQuery,
  onEditKind: openConnectionMapThoughtKindPicker,
  onEditText: editConnectionMapThought,
  onSaveBoard: saveConnectionMapAsBoard,
  onClose: closeConnectionMap,
});

const boardPlacementView = createBoardPlacementView({
  dialog: boardPlacementDialog,
  onCancel: cancelBoardPlacement,
  onConfirm: commitBoardPlacement,
});

const boardMutationService = createBoardMutationService({
  request: requestApi,
  prepare: prepareCloudBoardMutation,
});

const knowledgeOverview = createKnowledgeOverview({
  root: knowledgeOverviewRoot,
  load: () => requestApi('/thoughts/overview/'),
  onBack: () => showAccountView('menu', { focus: knowledgeOverviewOpen }),
});

const canvasMinimap = createCanvasMinimap({
  canvas: boardMinimapCanvas,
  onNavigate(worldPoint) {
    if (!isCanvasSpace(activeSpaceId)) return;
    const bounds = canvas.getBoundingClientRect();
    const usable = getBoardUsableRect();
    canvasCamera.x = (
      (usable.left + usable.right) / 2
      - bounds.left
      - worldPoint.x * canvasCamera.scale
    );
    canvasCamera.y = (
      (usable.top + usable.bottom) / 2
      - bounds.top
      - worldPoint.y * canvasCamera.scale
    );
    renderCanvasCamera();
    saveCanvasCamera();
  },
});

const boardRenderScheduler = createBoardRenderScheduler({
  requestFrame: requestAnimationFrame,
  cancelFrame: cancelAnimationFrame,
  onFlush(update) {
    if (!isCanvasSpace(activeSpaceId) || viewMode === 'spaces') return;

    const cards = update.allCards
      ? getMountedThoughts()
      : [...update.thoughtIds]
        .map(getThoughtById)
        .filter((thought) => thought?.element);

    cards.forEach(renderThought);
    if (update.connections) connectionRenderer.update();
    if (update.controls) renderBoardArrangeControl();
    if (update.minimap) renderCanvasMinimapNow();
  },
});

const historyTextPreview = createOverflowTextPreview({
  root: historyList,
  surface: historyPanelSurface,
  scrollRoot: historyScroll,
  itemSelector: '.history-item-content',
  textSelector: '.history-item-text',
});

const sidePanelGroup = createSidePanelGroup({
  root: document.documentElement,
  paletteQuery: sidePanelPaletteQuery,
});

let historyEdgeNavigation = null;

const historyPanel = sidePanelGroup.create({
  dialog: historyDialog,
  trigger: historyButton,
  closeButton: historyClose,
  onClose() {
    historyEdgeNavigation?.sync({ historyOpen: false });
    historyTextPreview.hide();
    historyFilterControls.close();
    renderHistoryPagination();
  },
});

const historyOpenEdgeControl = createEdgeHoverControl({
  button: historyEdgeOpen,
  resolvePosition: createViewportLeftEdgeResolver({
    button: historyEdgeOpen,
  }),
  isAvailable: () => (
    !historyDialog.open
    && !sidePanelGroup.getActiveDialog()
    && !canUseConnectionSearch()
    && !historyButton.disabled
  ),
  onActivate: openHistory,
});

const historyCloseEdgeControl = createEdgeHoverControl({
  button: historyEdgeDismiss,
  resolvePosition: createElementRightEdgeResolver({
    element: historyPanelSurface,
    button: historyEdgeDismiss,
  }),
  isAvailable: () => (
    historyDialog.open
    && historyDialog.dataset.presentation === 'palette'
  ),
  onActivate: () => historyPanel.close({ restoreFocus: true }),
});

historyEdgeNavigation = createHistoryEdgeNavigation({
  openControl: historyOpenEdgeControl,
  closeControl: historyCloseEdgeControl,
  availabilityQuery: edgeControlQuery,
});
historyEdgeNavigation.sync({ historyOpen: false });

const anchorsPanel = sidePanelGroup.create({
  dialog: anchorsDialog,
  trigger: anchorsButton,
  closeButton: anchorsClose,
  collapseRail: anchorsCollapseRail,
});

const boardConnectionsPopover = createBoardConnectionsPopover({
  element: boardConnectionsPopoverElement,
  list: boardConnectionsList,
  count: boardConnectionsCount,
  addAllButton: boardConnectionsAddAll,
  onAdd(sourceId, targetId) {
    addOneConnectedThoughtToBoard(sourceId, targetId);
  },
  onAddAll(sourceId) {
    addAllConnectedThoughtsToBoard(sourceId);
  },
});

function getCanvasMinimapSnapshot() {
  const bounds = canvas.getBoundingClientRect();
  const usable = getBoardUsableRect();
  const cards = getBoardThoughts().map((thought) => ({
      id: thought.id,
      x: thought.x,
      y: thought.y,
      width: thought.width || 280,
      height: thought.height || 96,
      selected: thought.id === selectedThoughtId,
    }));
  const cardIds = new Set(cards.map(({ id }) => id));
  const connections = activeRenderableConnections.filter(({ sourceId, targetId }) => (
    cardIds.has(sourceId) && cardIds.has(targetId)
  ));

  return {
    cards,
    connections,
    camera: { ...canvasCamera },
    viewport: {
      x: usable.left - bounds.left,
      y: usable.top - bounds.top,
      width: usable.width,
      height: usable.height,
    },
  };
}

function renderCanvasMinimapNow() {
  if (navigationHud.hidden) return;
  renderCanvasHud();
  canvasMinimap.render(getCanvasMinimapSnapshot());
}

function scheduleCanvasMinimapRender() {
  boardRenderScheduler.request({
    minimap: true,
    controls: true,
  });
}

function getBoardThoughts() {
  if (!isCanvasSpace(activeSpaceId)) return [];
  return getMountedThoughts();
}

function getMissingBoardConnectionItems(sourceId) {
  if (
    !isCanvasSpace(activeSpaceId)
    || (auth && serverThoughtsNextCursor)
  ) return [];

  const source = getThoughtById(sourceId);
  if (!source || !hasCanvasPlacement(source, activeSpaceId)) return [];

  const boardThoughts = getBoardThoughts();
  const boardIds = new Set(boardThoughts.map(({ id }) => id));
  const connectionIndex = buildConnectionIndex(thoughts);

  return getMissingBoardConnections(sourceId, connectionIndex, boardIds)
    .map(({ thoughtId, direction }) => {
      const thought = getThoughtById(thoughtId);
      if (!thought) return null;

      return {
        id: thought.id,
        text: thought.text,
        kind: getThoughtKnowledgeKind(thought),
        resolved: isThoughtResolved(thought),
        direction,
      };
    })
    .filter(Boolean);
}

function refreshBoardConnectionsPopover() {
  if (!boardConnectionsPopover.isOpen()) return;
  const sourceId = boardConnectionsPopover.getSourceId();
  boardConnectionsPopover.update(getMissingBoardConnectionItems(sourceId));
}

function renderBoardExpansionControls() {
  const boardActive = isCanvasSpace(activeSpaceId);
  const graphReady = !auth || (isCloudMode() && !serverThoughtsNextCursor);
  const boardThoughts = boardActive ? getBoardThoughts() : [];
  const boardIds = new Set(boardThoughts.map(({ id }) => id));
  const connectionIndex = boardActive && graphReady
    ? buildConnectionIndex(thoughts)
    : null;

  getMountedThoughts().forEach((thought) => {
    const button = thought.element.querySelector('.board-expand-button');
    if (!button) return;

    const missingIds = connectionIndex && boardIds.has(thought.id)
      ? getMissingBoardConnectionIds(thought.id, connectionIndex, boardIds)
      : [];
    button.hidden = missingIds.length === 0;
    if (!missingIds.length) return;

    button.textContent = `+${missingIds.length}`;
    const label = `Show ${missingIds.length} connected ${missingIds.length === 1 ? 'thought' : 'thoughts'}`;
    button.title = label;
    button.setAttribute('aria-label', label);
  });
}

function renderBoardArrangeControl() {
  const selectionState = getBoardSelectionViewState();
  const boardVisible = (
    isCanvasSpace(activeSpaceId)
    && viewMode !== 'spaces'
  );
  const boardThoughtCount = boardVisible ? getBoardThoughts().length : 0;
  boardTools.hidden = !boardVisible || boardThoughtCount === 0;
  boardSelectButton.hidden = !boardVisible || boardThoughtCount === 0;
  boardArrangeButton.hidden = (
    !BOARD_ARRANGE_ACTION_VISIBLE
    || !boardVisible
    || boardThoughtCount < 2
  );
  boardSelectButton.setAttribute('aria-pressed', String(selectionState.toolActive));
  boardSelectButton.title = selectionState.toolActive
    ? 'Stop selecting cards'
    : 'Select cards';
  boardSelectButton.setAttribute('aria-label', boardSelectButton.title);
  boardSelectButton.disabled = (
    boardArrangeInFlight
    || Boolean(magnetEditor || connectionEditor)
  );
  if (
    !BOARD_ARRANGE_ACTION_VISIBLE
    || !boardVisible
    || boardThoughtCount < 2
  ) return;

  const cloudUnavailable = Boolean(auth) && (
    !isCloudMode()
    || !navigator.onLine
  );
  boardArrangeButton.disabled = (
    boardArrangeInFlight
    || Boolean(magnetEditor || connectionEditor || selectionState.sessionActive)
  );
  boardArrangeButton.classList.toggle('is-working', boardArrangeInFlight);

  if (boardArrangeInFlight) boardArrangeButton.title = 'Arranging Board…';
  else if (cloudUnavailable) boardArrangeButton.title = 'Connect to arrange the saved Board';
  else boardArrangeButton.title = 'Arrange Board by connections';
  boardArrangeButton.setAttribute('aria-label', boardArrangeButton.title);
}

function hideBoardActionMessage() {
  window.clearTimeout(boardActionToastTimer);
  boardActionToastTimer = null;
  boardActionViewHandler = null;
  boardActionUndoHandler = null;
  boardActionUndoKind = null;
  boardActionView.hidden = true;
  boardActionToast.hidden = true;
}

function showBoardArrangeUndo(snapshot) {
  showBoardActionMessage('Board arranged', {
    onUndo: () => undoBoardArrange(snapshot),
    undoKind: 'arrange',
    duration: 15_000,
  });
}

function showBoardActionMessage(message, {
  onView = null,
  onUndo = null,
  undoKind = null,
  duration = 5_000,
} = {}) {
  window.clearTimeout(boardActionToastTimer);
  boardActionViewHandler = onView;
  boardActionUndoHandler = onUndo;
  boardActionUndoKind = undoKind;
  boardActionToastMessage.textContent = message;
  boardActionView.hidden = !onView;
  boardActionView.disabled = false;
  boardActionUndo.hidden = !onUndo;
  boardActionUndo.disabled = false;
  boardActionToast.hidden = false;
  boardActionToastTimer = window.setTimeout(hideBoardActionMessage, duration);
}

function renderAppearancePicker() {
  appearanceOptions.forEach((option) => {
    const selected = option.dataset.themeValue === themeMode;
    option.classList.toggle('is-selected', selected);
    option.setAttribute('aria-checked', String(selected));
  });
}

function applyTheme() {
  resolvedTheme = resolveTheme(themeMode, systemThemeQuery.matches);
  document.documentElement.dataset.theme = resolvedTheme;
  document.documentElement.dataset.themeMode = themeMode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    'content',
    resolvedTheme === ThemeMode.DARK ? '#0e0d14' : '#f9f8fe',
  );
  spatialView?.setTheme(resolvedTheme);
  renderAppearancePicker();
  scheduleCanvasMinimapRender();
}

function storeThemeMode() {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeMode);
  } catch {
    // The selected theme still applies for this session when storage is disabled.
  }
}

function setThemeMode(nextMode) {
  const normalizedMode = normalizeThemeMode(nextMode);
  if (normalizedMode === themeMode) return;
  themeMode = normalizedMode;
  storeThemeMode();
  applyTheme();
  announce(`Appearance changed to ${themeMode}.`);
}

function loadSpatialLayoutMode() {
  try {
    const stored = localStorage.getItem(SPATIAL_LAYOUT_MODE_STORAGE_KEY);
    if (stored) return normalizeSpatialLayoutMode(stored);

    const legacy = localStorage.getItem(LEGACY_SPATIAL_LAYOUT_MODE_STORAGE_KEY);
    return legacy === SpatialLayoutMode.BOARD_LANDSCAPE
      ? SpatialLayoutMode.CONNECTION_LANDSCAPE
      : normalizeSpatialLayoutMode(legacy);
  } catch {
    return SpatialLayoutMode.CONSTELLATIONS;
  }
}

function storeSpatialLayoutMode() {
  try {
    localStorage.setItem(SPATIAL_LAYOUT_MODE_STORAGE_KEY, spatialLayoutMode);
  } catch {
    // Spatial layout remains available for this session when storage is disabled.
  }
}

function spatialLayoutLabel(mode = spatialLayoutMode) {
  return getSpatialLayoutLabel(mode);
}

function closeSpatialLayoutMenu() {
  spatialLayoutMenu.hidden = true;
  spatialLayoutButton.setAttribute('aria-expanded', 'false');
}

function renderSpatialLayoutPicker() {
  spatialLayoutButton.setAttribute(
    'aria-label',
    `Choose Spatial layout. Current: ${spatialLayoutLabel()}.`,
  );
  spatialLayoutOptions.forEach((option) => {
    option.setAttribute(
      'aria-checked',
      String(option.dataset.spatialLayout === spatialLayoutMode),
    );
  });
  spatialOrbitButton.disabled = isSpatialLandscapeMode(spatialLayoutMode);
  spatialOrbitButton.setAttribute('aria-pressed', String(spatialOrbitActive));
  spatialHelp.textContent = spatialOrbitActive
    ? 'Pull a thought to center it · Drag to pan · Scroll to zoom · Esc to exit'
    : isSpatialLandscapeMode(spatialLayoutMode)
    ? 'Select a thought · Drag the background to rotate · Scroll to zoom'
    : 'Drag a node · Drag the background to rotate · Scroll to zoom';
}

function canFocusSelectedSpatialThought() {
  return Boolean(
    isSpatialSpace(activeSpaceId)
    && selectedThoughtId
    && spatialView,
  );
}

function focusSelectedSpatialThought() {
  if (!canFocusSelectedSpatialThought()) return false;

  return spatialView.focusThought(selectedThoughtId);
}

function setSpatialLayoutMode(mode) {
  const nextMode = normalizeSpatialLayoutMode(mode);
  if (nextMode === spatialLayoutMode) {
    closeSpatialLayoutMenu();
    return;
  }

  spatialLayoutMode = nextMode;
  clearSpatialNavigationHistory();
  storeSpatialLayoutMode();
  renderSpatialLayoutPicker();
  closeSpatialLayoutMenu();
  refreshSpatialGraph({ fitAfterLayout: true });
  announce(`Spatial layout changed to ${spatialLayoutLabel()}.`);
}

function buildSpatialSourceGraph() {
  const availableIds = new Set(thoughts.map((thought) => thought.id));
  const boardById = new Map(boards.map((board) => [board.id, board]));
  const links = flattenConnections(thoughts).filter(({ sourceId, targetId }) => (
    availableIds.has(sourceId) && availableIds.has(targetId)
  ));
  const connectionCounts = new Map();
  links.forEach(({ sourceId, targetId }) => {
    connectionCounts.set(sourceId, (connectionCounts.get(sourceId) || 0) + 1);
    connectionCounts.set(targetId, (connectionCounts.get(targetId) || 0) + 1);
  });

  const nodes = thoughts.map((thought) => {
    const connectionCount = connectionCounts.get(thought.id) || 0;
    return {
      id: thought.id,
      text: getThoughtPresentation(thought).primaryText,
      kind: getThoughtKnowledgeKind(thought),
      createdAt: Number.isFinite(thought.createdAt) ? thought.createdAt : null,
      radius: Math.min(13, 5 + Math.sqrt(connectionCount) * 1.6),
      connectionCount,
      boardGroups: getCanvasPlacementIds(thought)
        .map((boardId) => boardById.get(boardId))
        .filter(Boolean)
        .map((board) => ({
          id: board.id,
          title: typeof board.title === 'string' && board.title.trim()
            ? board.title.trim()
            : 'Board',
        })),
      pinnedPosition: getSpatialPlacement(thought, activeSpaceId),
    };
  });
  return { nodes, links, layoutMode: spatialLayoutMode };
}

function buildSpatialGraph() {
  const graph = buildSpatialSourceGraph();
  if (
    spatialScope.mode === SpatialScopeMode.CONTEXT
    && !graph.nodes.some(({ id }) => id === spatialScope.rootId)
  ) {
    spatialScope = createAllSpatialScope();
    clearSpatialNavigationHistory();
  }
  const scopedGraph = applySpatialScope(graph, spatialScope);
  spatialScopeVisibleCount = scopedGraph.nodes.length;
  return scopedGraph;
}

function isThoughtInSpatialScope(thoughtId, graph = buildSpatialSourceGraph()) {
  return getSpatialScopeIds(graph, spatialScope).has(thoughtId);
}

function renderSpatialScopeControls() {
  const spatialActive = isSpatialSpace(activeSpaceId) && viewMode !== 'spaces';
  const contextActive = spatialScope.mode === SpatialScopeMode.CONTEXT;
  spatialScopeStatus.hidden = !spatialActive || !contextActive;

  if (contextActive) {
    spatialScopeSummary.textContent = `Context · ${spatialScopeVisibleCount} ${spatialScopeVisibleCount === 1 ? 'thought' : 'thoughts'}`;
  }

  const canUseSelectedThought = Boolean(
    spatialActive
    && selectedThoughtId
    && getThoughtById(selectedThoughtId)
    && !connectionEditor
    && !magnetEditor,
  );
  spatialContextButton.disabled = !canUseSelectedThought;
  spatialContextButton.textContent = contextActive
    ? (spatialScope.rootId === selectedThoughtId ? 'Refresh context' : 'Use as context')
    : 'Show context';
  spatialContextButton.setAttribute('aria-label', spatialContextButton.textContent);
}

function showSpatialContext(rootId) {
  if (!isSpatialSpace(activeSpaceId) || !rootId) return false;

  const nextScope = createContextSpatialScope(buildSpatialSourceGraph(), rootId);
  if (nextScope.mode !== SpatialScopeMode.CONTEXT) return false;

  spatialScope = nextScope;
  clearSpatialNavigationHistory();
  refreshSpatialGraph({
    fitAfterLayout: true,
    transition: { kind: SpatialGraphTransitionKind.REBUILD },
  });
  announce(`Showing context with ${buildSpatialGraph().nodes.length} thoughts.`);
  return true;
}

function showAllSpatialThoughts() {
  if (spatialScope.mode === SpatialScopeMode.ALL) return;

  spatialScope = createAllSpatialScope();
  clearSpatialNavigationHistory();
  refreshSpatialGraph({
    fitAfterLayout: true,
    transition: { kind: SpatialGraphTransitionKind.REBUILD },
  });
  announce('Showing all thoughts in Spatial.');
}

async function ensureSpatialView() {
  if (spatialView) return spatialView;
  if (!spatialViewPromise) {
    spatialViewPromise = import('./spatial-view.js')
      .then(({ createSpatialView }) => {
        spatialView = createSpatialView({
          container: spatialWorld,
          theme: resolvedTheme,
          storageKey: `${SPATIAL_CAMERA_STORAGE_PREFIX}spatial-1`,
          layoutStorageKey: `${SPATIAL_LAYOUT_STORAGE_PREFIX}spatial-1:`,
          layoutMode: spatialLayoutMode,
          onOrbitChange(enabled) {
            spatialOrbitActive = enabled;
            renderSpatialLayoutPicker();
          },
          onThoughtSelect(thoughtId) {
            void navigateToSpatialThought(thoughtId, { focus: false });
          },
          onConnectionTargetToggle(thoughtId) {
            const thought = getThoughtById(thoughtId);
            if (thought) toggleConnectionCandidate(thought);
          },
          onThoughtActivate(thoughtId) {
            const thought = getThoughtById(thoughtId);
            if (thought) startThoughtTextEditing(thought);
          },
          onThoughtMove(thoughtId, position) {
            if (!isSpatialSpace(activeSpaceId)) return;
            const thought = getThoughtById(thoughtId);
            if (!thought || position.pinned !== true) return;
            thought.meta = withSpatialPlacement(thought.meta, activeSpaceId, position);
            saveThoughts();
            if (isCloudMode()) enqueueThoughtMetaPatch(thought, ['spatial']);
            renderThoughtInspector();
          },
          onDismissRequest() {
            if (connectionEditor) {
              closeConnectionEditor();
              announce('Connection changes cancelled.');
              return;
            }
            if (selectedThoughtId) clearThoughtSelection();
          },
          onError(message) {
            announce(message);
          },
        });
        return spatialView;
      })
      .catch((error) => {
        spatialViewPromise = null;
        console.error('Unable to initialize Spatial view.', error);
        announce('3D rendering is unavailable in this browser.');
        return null;
      });
  }
  return spatialViewPromise;
}

function refreshSpatialGraph({ fitAfterLayout = false, transition = null } = {}) {
  if (!spatialView || !isSpatialSpace(activeSpaceId)) return;
  spatialView.setGraph(
    {
      ...buildSpatialGraph(),
      fitAfterLayout,
    },
    { transition },
  );
  spatialView.setSelectedThought(selectedThoughtId);
  renderThoughtInspector();
}

async function activateSpatialView() {
  const finishDiagnostics = pageLoadDiagnostics.begin('spatial:activate', {
    blocking: false,
    thoughtCount: thoughts.length,
  });
  boardViewport.hidden = true;
  spatialWorld.hidden = false;
  const view = await ensureSpatialView();
  if (!view || !isSpatialSpace(activeSpaceId)) {
    finishDiagnostics('skipped', { reason: view ? 'space-changed' : 'unavailable' });
    return;
  }
  view.setGraph(buildSpatialGraph());
  view.setSelectedThought(selectedThoughtId);
  view.activate();
  renderThoughtInspector();
  finishDiagnostics('complete', { visibleThoughtCount: spatialScopeVisibleCount });
}

function deactivateSpatialView() {
  ++spatialNavigationRequestId;
  spatialView?.deactivate();
  thoughtInspectorStack.hidden = true;
  spatialInspector.hidden = true;
  spatialWorld.hidden = true;
  boardViewport.hidden = false;
  renderSpatialScopeControls();
}

const knowledgeKindPicker = createKnowledgeKindPicker({
  menu: knowledgePickerMenu,
  onClose() {
    knowledgeKindEditor = null;
  },
});

function mountLinkFields(host, {
  variant = 'detail',
  slots = {},
  onCommit,
} = {}) {
  const fragment = linkFieldsTemplate.content.cloneNode(true);
  const root = fragment.firstElementChild;
  const list = root.querySelector('[data-link-list]');
  const trigger = root.querySelector('[data-link-trigger]');
  const popover = root.querySelector('[data-link-popover]');

  host.append(root);
  slots.list?.append(list);
  slots.trigger?.append(trigger);
  slots.popover?.append(popover);

  return createLinkFields({
    root,
    elements: { list, trigger, popover },
    itemTemplate: linkItemTemplate,
    requestPreview: requestLinkPreview,
    onCommit,
    variant,
  });
}

async function requestLinkPreview(url) {
  if (!auth) throw new Error('Sign in to load a page title automatically.');
  return requestApi('/link-preview/', {
    method: 'POST',
    body: { url },
  });
}

const composerLinkFields = mountLinkFields(composerLinkFieldsRoot, {
  variant: 'compact',
  slots: {
    list: composerLinkListHost,
    trigger: composerLinkTriggerHost,
  },
  onCommit() {
    input.focus({ preventScroll: true });
  },
});
const editorLinkFields = mountLinkFields(thoughtFocusLinkFieldsRoot, {
  variant: 'detail',
});
const connectionMapCreateLinkFields = mountLinkFields(
  connectionMapCreateLinkFieldsRoot,
  {
    variant: 'compact',
  },
);

const thoughtEditor = createThoughtEditor({
  dialog: thoughtFocusDialog,
  form: thoughtFocusForm,
  textarea: thoughtFocusEditor,
  linkFields: editorLinkFields,
  counter: thoughtFocusCount,
  discardButton: thoughtFocusDiscard,
  resolveButton: thoughtFocusResolve,
  maximum: MAX_THOUGHT_TEXT_LENGTH,
  warningThreshold: THOUGHT_TEXT_WARNING_THRESHOLD,
  onResolvedChange(resolved) {
    renderKnowledgeKindTrigger(
      thoughtFocusKind,
      thoughtEditor.getKind(),
      { resolved },
    );
  },
  onSave({ thoughtId, draft }) {
    const thought = getThoughtById(thoughtId);
    if (!thought) return false;

    const validation = validateThoughtDraft(draft, {
      maximumTextLength: MAX_THOUGHT_TEXT_LENGTH,
    });
    if (!validation.valid) {
      announce(validation.message);
      return false;
    }

    const patch = createThoughtContentPatch(draft);
    const nextMeta = mergeMetaPatch(thought.meta, patch.meta_patch);
    const changed = (
      patch.text !== thought.text
      || JSON.stringify(nextMeta) !== JSON.stringify(thought.meta || {})
    );

    if (changed) {
      thought.text = patch.text;
      thought.meta = nextMeta;
      saveThoughts();
      if (isCloudMode()) enqueueThoughtPatch(thought, patch);
      if (historyDialog.open) renderHistory();
      if (connectionMapSession) {
        renderThought(thought);
        renderConnectionMap();
      } else if (isSpatialSpace(activeSpaceId)) {
        refreshSpatialGraph();
      } else {
        renderThought(thought);
        measureThought(thought);
        if (isFlowSpace(activeSpaceId) && thought.pinned) {
          constrainThought(thought);
          updatePinnedLayoutMeta(thought);
        }
      }
      rebuildConnectionLayer();
      announce('Thought updated.');
    }

    return true;
  },
  onClose({ thoughtId, origin, restoreFocus }) {
    // Saving can refresh the graph while the editor is still open.
    // Re-enable navigation after the modal session has actually closed.
    if (origin === 'connection-map') {
      if (restoreFocus) connectionMapView.focusThought(thoughtId);
      return;
    }
    if (isCanvasSpace(activeSpaceId) || isSpatialSpace(activeSpaceId)) {
      renderThoughtInspector();
    }
    if (!restoreFocus) return;
    if (isSpatialSpace(activeSpaceId)) {
      spatialInspectorEdit.focus({ preventScroll: true });
      return;
    }
    getThoughtById(thoughtId)?.element?.focus({ preventScroll: true });
  },
});

function renderComposerKnowledgeKind(kind) {
  composerKnowledgeKind = kind;
  renderKnowledgeKindTrigger(knowledgePickerTrigger, kind);
  renderComposerRelation();
}

function getComposerRelationTarget() {
  const target = composerRelationTargetId
    ? getThoughtById(composerRelationTargetId)
    : null;

  if (!target) composerRelationTargetId = null;
  return target;
}

function renderComposerPlaceholder() {
  input.placeholder = getKnowledgeKindPlaceholder(composerKnowledgeKind);
}

function renderComposerRelation() {
  const target = getComposerRelationTarget();
  composerRelation.hidden = !target;

  if (!target) {
    composerRelationLabel.textContent = '';
    renderComposerPlaceholder();
    return;
  }

  composerRelationLabel.textContent = getThoughtPresentation(target).primaryText;
  input.placeholder = `Add a related ${getKnowledgeKindLabel(composerKnowledgeKind).toLowerCase()}…`;
}

function clearComposerRelation() {
  composerRelationTargetId = null;
  renderComposerRelation();
}

function beginRelatedThought() {
  const anchor = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  if (!isSpatialSpace(activeSpaceId) || !anchor) return;
  if (connectionEditor || magnetEditor || blockEditsDuringAccountSync()) return;

  composerRelationTargetId = anchor.id;
  renderComposerRelation();
  input.focus({ preventScroll: true });
}

function resizeComposer() {
  const maxHeight = 120;
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, maxHeight)}px`;
  input.style.overflowY = input.scrollHeight > maxHeight ? 'auto' : 'hidden';
}

renderComposerKnowledgeKind(composerKnowledgeKind);
resizeComposer();

// App chrome owns its geometry. Board and Spatial consumers observe that one
// layout instead of duplicating offsets for every floating control.
let chromeLayoutFrame = null;
function scheduleChromeLayoutUpdate() {
  if (chromeLayoutFrame) return;

  chromeLayoutFrame = requestAnimationFrame(() => {
    chromeLayoutFrame = null;
    const bottomDockHeight = Math.ceil(bottomDock.getBoundingClientRect().height);
    const composerBottomInset = Math.max(
      0,
      Math.ceil(window.innerHeight - form.getBoundingClientRect().bottom),
    );
    document.documentElement.style.setProperty('--bottom-dock-height', `${bottomDockHeight}px`);
    document.documentElement.style.setProperty('--composer-bottom-inset', `${composerBottomInset}px`);
    spatialWorld.style.setProperty('--spatial-composer-height', `${bottomDockHeight}px`);
    scheduleCanvasMinimapRender();
  });
}

const chromeSizeObserver = new ResizeObserver(scheduleChromeLayoutUpdate);
chromeSizeObserver.observe(topToolbar);
chromeSizeObserver.observe(bottomDock);
chromeSizeObserver.observe(thoughtInspectorStack);
scheduleChromeLayoutUpdate();

function openComposerKnowledgeKindPicker() {
  if (magnetEditor || connectionEditor) {
    announce('Finish the current card relationship first.');
    return;
  }

  if (knowledgeKindPicker.isOpenFor(knowledgePickerTrigger)) {
    knowledgeKindPicker.close({ restoreFocus: true });
    return;
  }

  knowledgeKindPicker.close();
  knowledgeKindEditor = { mode: 'create' };
  knowledgeKindPicker.openFor({
    trigger: knowledgePickerTrigger,
    value: composerKnowledgeKind,
    onSelect(kind) {
      renderComposerKnowledgeKind(kind);
      announce(`New knowledge type: ${getKnowledgeKindLabel(kind)}.`);
    },
  });
}

function openThoughtKnowledgeKindPicker(
  thought,
  trigger = thought.element.querySelector('.thought-kind-button'),
) {
  if (magnetEditor || connectionEditor) {
    announce('Finish the current card relationship first.');
    return;
  }
  if (blockEditsDuringAccountSync()) return;

  if (knowledgeKindPicker.isOpenFor(trigger)) {
    knowledgeKindPicker.close({ restoreFocus: true });
    return;
  }

  knowledgeKindPicker.close();
  knowledgeKindEditor = {
    mode: 'edit',
    thoughtId: thought.id,
  };
  knowledgeKindPicker.openFor({
    trigger,
    value: (
      thoughtEditor.isOpen() && thoughtEditor.getThoughtId() === thought.id
        ? thoughtEditor.getKind()
        : getThoughtKnowledgeKind(thought)
    ),
    onSelect(kind) {
      if (thoughtEditor.isOpen() && thoughtEditor.getThoughtId() === thought.id) {
        thoughtEditor.setKind(kind);
        renderKnowledgeKindTrigger(thoughtFocusKind, kind, {
          resolved: thoughtEditor.getResolved(),
        });
        window.requestAnimationFrame(() => {
          thoughtFocusEditor.focus({ preventScroll: true });
        });
        return;
      }

      updateThoughtKnowledgeKind(thought, kind);
    },
  });
}

function openThoughtFocusKnowledgeKindPicker() {
  const thoughtId = thoughtEditor.getThoughtId();
  const thought = thoughtId
    ? getThoughtById(thoughtId)
    : null;

  if (!thought || !thoughtEditor.isOpen()) return;

  openThoughtKnowledgeKindPicker(thought, thoughtFocusKind);
}

function updateThoughtKnowledgeKind(thought, kind) {
  if (blockEditsDuringAccountSync()) return;
  if (getThoughtKnowledgeKind(thought) === kind) return;

  setThoughtKnowledgeKind(thought, kind);
  if (thoughtEditor.isOpen() && thoughtEditor.getThoughtId() === thought.id) {
    renderKnowledgeKindTrigger(thoughtFocusKind, kind, {
      resolved: thoughtEditor.getResolved(),
    });
    window.requestAnimationFrame(() => {
      thoughtFocusEditor.focus({ preventScroll: true });
    });
  }
  if (connectionMapSession) {
    renderThought(thought);
    renderConnectionMap();
    requestAnimationFrame(() => connectionMapView.focusThought(thought.id, { kind: true }));
  } else if (isSpatialSpace(activeSpaceId)) refreshSpatialGraph();
  else renderThought(thought);
  saveThoughts();
  if (isCloudMode()) enqueueThoughtMetaPatch(thought, ['knowledge']);
  if (historyDialog.open) renderHistory();
  announce(`Knowledge type changed to ${getKnowledgeKindLabel(kind)}.`);
}

function handleKnowledgeKindTriggerKeyDown(event, openPicker) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  event.stopPropagation();
  openPicker();
}

function storeAuth() {
  if (!auth) return;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({
    id: auth.id,
    email: auth.email,
  }));
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
}

function storeRefreshToken(token) {
  refreshToken = token;
  if (token) localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, token);
  else localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
}

function applyTokenSession(payload) {
  const session = parseTokenSession(payload);
  if (!session) throw new Error('The server returned an invalid sign-in response.');

  auth = session.account;
  accessToken = session.accessToken;
  storeRefreshToken(session.refreshToken);
  storeAuth();
}

function isCloudMode() {
  return Boolean(auth) && sessionValidated && !syncPending && serverStateReady;
}

function setApplicationReady(ready) {
  applicationReady = ready;
  document.documentElement.dataset.appReady = String(ready);
  canvas.setAttribute('aria-busy', String(!ready));
  composerWrap.inert = !ready;
  historyButton.disabled = !ready;
  spacesButton.disabled = !ready;
  anchorsButton.disabled = !ready;
  pageLoadDiagnostics.mark(ready ? 'ui:unlocked' : 'ui:locked');
}

function ensureFlowAnimation() {
  if (
    flowAnimationFrameId !== null
    || !isFlowSpace(activeSpaceId)
  ) return;

  lastTimestamp = performance.now();
  flowAnimationFrameId = window.requestAnimationFrame(animate);
}

function blockEditsDuringAccountSync() {
  if (!auth || (serverStateReady && !syncPending && !syncInFlight)) return false;

  announce('Your local thoughts are being synced. Please try again in a moment.');
  return true;
}

function pendingSyncStorageKey(accountId) {
  return `${PENDING_SYNC_STORAGE_PREFIX}${accountId}`;
}

function outboxStorageKey(accountId) {
  return `${OUTBOX_STORAGE_PREFIX}${accountId}`;
}

function clearLegacyAccountSnapshot(accountId) {
  const result = removeLegacyAccountSnapshot(localStorage, accountId);
  if (result.removed) {
    pageLoadDiagnostics.mark('storage:legacy-account-snapshot:removed');
  } else if (result.error) {
    pageLoadDiagnostics.mark('storage:legacy-account-snapshot:remove-failed', {
      ...pageLoadErrorDetails(result.error),
    });
  }
}

function quarantineLegacyOutbox(accountId) {
  const legacyKey = `${LEGACY_OUTBOX_STORAGE_PREFIX}${accountId}`;
  const raw = localStorage.getItem(legacyKey);
  if (!raw) return false;

  try {
    const quarantineKey = `${QUARANTINED_OUTBOX_STORAGE_PREFIX}${accountId}`;
    if (!localStorage.getItem(quarantineKey)) {
      localStorage.setItem(quarantineKey, raw);
    }
    localStorage.removeItem(legacyKey);
    return true;
  } catch {
    return false;
  }
}

function resetHistoryResults() {
  window.clearTimeout(historySearchTimer);
  historyThoughtIds = [];
  historyNextCursor = null;
  historyHasMore = false;
  historyLoading = false;
  historyLoadError = false;
  historyHasLoaded = false;
  historyRequestId += 1;
}

function applyHistoryFilters(nextFilters) {
  historyFilters = createHistoryFilters(nextFilters);
  historyFilterControls.render(historyFilters);
  resetHistoryResults();
  renderHistory();
  if (auth) void loadHistoryPage({ reset: true });
}

function resetPaginatedThoughtState() {
  window.clearTimeout(connectionSearchTimer);
  window.clearTimeout(historyAddedStateTimer);
  serverThoughtsRequestId += 1;
  serverThoughtsNextCursor = null;
  resetHistoryResults();
  historyNeedsRefresh = false;
  recentlyAddedHistoryThoughtId = null;
  connectionSearchThoughtIds = [];
  connectionSearchNextCursor = null;
  connectionSearchHasMore = false;
  connectionSearchLoading = false;
  connectionSearchRequestId += 1;
  renderHistoryPagination();
  renderConnectionSearchLoadMore();
}

function loadOutbox(accountId) {
  try {
    const operations = JSON.parse(localStorage.getItem(outboxStorageKey(accountId)));
    if (!Array.isArray(operations)) return [];

    return operations.filter((operation) => (
      typeof operation?.operationId === 'string'
      && typeof operation?.thoughtId === 'string'
      && ['create', 'patch', 'delete'].includes(operation.type)
      && ['pending', 'blocked', 'conflict'].includes(operation.status)
      && (
        (operation.type === 'create' && typeof operation.payload?.text === 'string')
        || (
          operation.type === 'patch'
          && Number.isInteger(operation.baseRevision)
          && operation.baseRevision >= 1
          && operation.patch
          && typeof operation.patch === 'object'
        )
        || (
          operation.type === 'delete'
          && Number.isInteger(operation.baseRevision)
          && operation.baseRevision >= 0
        )
      )
    ));
  } catch {
    return [];
  }
}

function summarizeOutbox(operations) {
  return operations.reduce((summary, operation) => {
    summary.operationCount += 1;
    summary[`${operation.status}Count`] += 1;
    summary[`${operation.type}Count`] += 1;
    return summary;
  }, {
    operationCount: 0,
    pendingCount: 0,
    blockedCount: 0,
    conflictCount: 0,
    createCount: 0,
    patchCount: 0,
    deleteCount: 0,
  });
}

function saveOutbox(accountId, operations) {
  try {
    if (!operations.length) {
      localStorage.removeItem(outboxStorageKey(accountId));
      return;
    }

    localStorage.setItem(outboxStorageKey(accountId), JSON.stringify(operations));
  } catch (error) {
    pageLoadDiagnostics.mark('outbox:write:failed', {
      ...summarizeOutbox(operations),
      ...pageLoadErrorDetails(error),
    });
    throw error;
  }
}

function serializableThoughts(source = thoughts) {
  return source.map(({ element, width, height, ...thought }) => thought);
}

function cloneMeta(meta = {}) {
  return JSON.parse(JSON.stringify(meta));
}

function canvasCameraStorageKey(spaceId) {
  return `${CANVAS_CAMERA_STORAGE_PREFIX}${spaceId}`;
}

function defaultCanvasCamera() {
  return { x: 0, y: 0, scale: MAX_CANVAS_SCALE };
}

function loadCanvasCamera(spaceId) {
  if (!isCanvasSpace(spaceId)) return defaultCanvasCamera();

  try {
    const stored = JSON.parse(localStorage.getItem(canvasCameraStorageKey(spaceId)));
    if (!stored || !Number.isFinite(stored.x) || !Number.isFinite(stored.y)) {
      return defaultCanvasCamera();
    }

    return {
      x: stored.x,
      y: stored.y,
      scale: Math.min(
        MAX_CANVAS_SCALE,
        Math.max(MIN_CANVAS_SCALE, Number.isFinite(stored.scale) ? stored.scale : 1),
      ),
    };
  } catch {
    return defaultCanvasCamera();
  }
}

function saveCanvasCamera() {
  if (!isCanvasSpace(activeSpaceId)) return;
  localStorage.setItem(canvasCameraStorageKey(activeSpaceId), JSON.stringify(canvasCamera));
}

function renderCanvasHud() {
  const percentage = Math.round(canvasCamera.scale * 100);
  canvasResetZoom.textContent = `${percentage}%`;
  canvasZoomIn.disabled = canvasCamera.scale >= MAX_CANVAS_SCALE;
  canvasZoomOut.disabled = canvasCamera.scale <= MIN_CANVAS_SCALE;
}

function renderCanvasCamera() {
  const activeCanvas = isCanvasSpace(activeSpaceId);
  canvas.classList.toggle('is-static-canvas', activeCanvas);
  canvas.classList.toggle('is-spatial-canvas', isSpatialSpace(activeSpaceId));
  canvasWorld.style.transform = activeCanvas
    ? `translate3d(${canvasCamera.x}px, ${canvasCamera.y}px, 0) scale(${canvasCamera.scale})`
    : '';
  scheduleCanvasMinimapRender();
}

function applyCanvasPlacement(thought) {
  const placement = getCanvasPlacement(thought, activeSpaceId);
  if (!placement) return false;

  thought.x = placement.x;
  thought.y = placement.y;
  thought.vx = 0;
  thought.vy = 0;
  thought.rotation = 0;
  return true;
}

function updateCanvasPlacement(thought) {
  thought.meta = withCanvasPlacement(thought.meta, activeSpaceId, {
    x: thought.x,
    y: thought.y,
  });
}

function clientPointToCanvasWorld(clientX, clientY) {
  const bounds = boardViewport.getBoundingClientRect();
  return clientPointToBoardWorld({ x: clientX, y: clientY }, bounds, canvasCamera);
}

function pointerToCanvasWorld(event) {
  return clientPointToCanvasWorld(event.clientX, event.clientY);
}

function hasBoardSelectionSession() {
  return Boolean(boardSelection && isCanvasSpace(activeSpaceId));
}

function usesBoardSelectionTool() {
  return Boolean(
    hasBoardSelectionSession()
    && boardSelectionUsesTool(boardSelection),
  );
}

function getBoardSelectionViewState() {
  const sessionActive = hasBoardSelectionSession();
  const toolActive = sessionActive && usesBoardSelectionTool();
  const selectedCount = sessionActive ? boardSelection.selectedIds.size : 0;

  return {
    sessionActive,
    toolActive,
    selectedCount,
    showToolbar: sessionActive,
    showCopy: Boolean(sessionActive && selectedCount > 0),
    showPlace: Boolean(sessionActive && selectedCount > 0 && auth),
  };
}

function renderBoardThoughtSelectionState(thought) {
  if (!thought.element) return;
  const selected = Boolean(boardSelection?.selectedIds.has(thought.id));
  const dragging = Boolean(boardSelectionDrag?.origins.has(thought.id));
  thought.element.classList.toggle('is-board-selected', selected);
  thought.element.classList.toggle('is-board-selection-dragging', dragging);
}

function renderBoardSelectionUi() {
  const state = getBoardSelectionViewState();
  canvas.classList.toggle('is-board-selecting', state.toolActive);
  getMountedThoughts().forEach(renderBoardThoughtSelectionState);
  renderRelationshipUi();
  renderBoardArrangeControl();
}

function ensureBoardSelection({ tool = BoardSelectionTool.DEFAULT } = {}) {
  if (!isCanvasSpace(activeSpaceId) || boardArrangeInFlight) return false;

  if (!boardSelection) {
    if (magnetEditor || connectionEditor || thoughtEditor.isOpen()) {
      announce('Finish editing the current card first.');
      return false;
    }

    clearThoughtSelection();
    boardConnectionsPopover.close();
    knowledgeKindPicker.close();
  }

  boardSelection = ensureBoardSelectionSession(boardSelection, { tool });
  renderBoardSelectionUi();
  return true;
}

function openBoardSelection() {
  if (!ensureBoardSelection({ tool: BoardSelectionTool.SELECT })) return false;
  announce('Select cards to move together.');
  return true;
}

function clearBoardSelection() {
  if (!boardSelection) return;
  if (!usesBoardSelectionTool()) {
    closeBoardSelection({ announceMessage: 'Selection cleared.' });
    return;
  }

  boardSelection = clearBoardSelectionSession(boardSelection);
  renderBoardSelectionUi();
  announce('Selection cleared.');
}

function closeBoardSelection({
  restoreFocus = false,
  announceMessage = 'Card selection finished.',
} = {}) {
  if (!boardSelection) return;
  if (boardSelectionGesture) {
    finishBoardSelectionGesture(null, { cancelled: true });
  }
  if (boardSelectionDrag || dragCandidate) stopDrag(null, { cancelled: true });

  boardSelection = null;
  boardSelectionDrag = null;
  boardSelectionGesture = null;
  boardSelectionMarqueeElement.hidden = true;
  renderBoardSelectionUi();
  if (restoreFocus && !boardSelectButton.hidden) {
    boardSelectButton.focus({ preventScroll: true });
  }
  if (announceMessage) announce(announceMessage);
}

function closeBoardPlacementMenu({ restoreFocus = false } = {}) {
  if (boardPlacementMenu.hidden) return;
  boardPlacementMenu.hidden = true;
  selectionPlace.setAttribute('aria-expanded', 'false');
  if (restoreFocus && !selectionPlace.hidden) {
    selectionPlace.focus({ preventScroll: true });
  }
}

function openBoardPlacementMenu() {
  if (!hasBoardSelectionSession() || !boardSelection.selectedIds.size || !auth) return;
  boardPlacementMenu.hidden = false;
  selectionPlace.setAttribute('aria-expanded', 'true');
  boardPlacementAdd.focus({ preventScroll: true });
}

function toggleBoardPlacementMenu() {
  if (boardPlacementMenu.hidden) openBoardPlacementMenu();
  else closeBoardPlacementMenu({ restoreFocus: true });
}

function restoreBoardPlacementSelection(session) {
  if (
    !session
    || activeSpaceId !== session.sourceBoardId
    || !isCanvasSpace(activeSpaceId)
  ) return;

  if (!openBoardSelection()) return;
  boardSelection = setBoardSelectionSessionIds(
    boardSelection,
    session.thoughtIds.filter((thoughtId) => (
      hasCanvasPlacement(getThoughtById(thoughtId), activeSpaceId)
    )),
  );
  renderBoardSelectionUi();
}

function startBoardPlacement(operation) {
  if (
    !auth
    || !hasBoardSelectionSession()
    || !boardSelection.selectedIds.size
    || blockEditsDuringAccountSync()
  ) return;

  const session = createBoardPlacementSession({
    operation,
    sourceBoardId: activeSpaceId,
    selectedIds: boardSelection.selectedIds,
    thoughts,
  });
  if (!session) return;

  boardPlacementSession = session;
  closeBoardPlacementMenu();
  closeBoardSelection();
  openSpacesOverview({
    purpose: 'board-placement',
    returnFocus: boardSelectButton,
  });
}

function boardPlacementVisibleWorld(boardId) {
  const bounds = canvas.getBoundingClientRect();
  const camera = loadCanvasCamera(boardId);
  return {
    x: -camera.x / camera.scale,
    y: -camera.y / camera.scale,
    width: Math.max(1, bounds.width) / camera.scale,
    height: Math.max(1, bounds.height) / camera.scale,
    scale: camera.scale,
  };
}

function boardPlacementDefaultWorld() {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: 0,
    y: 0,
    width: Math.max(1, bounds.width),
    height: Math.max(1, bounds.height),
    scale: 1,
  };
}

function boardPlacementCards(boardId) {
  return thoughts.flatMap((thought) => {
    const position = getCanvasPlacement(thought, boardId);
    if (!position) return [];
    return [{
      thought,
      position,
      width: boardGeometry.cardWidth,
      height: boardGeometry.cardHeight,
    }];
  });
}

function openBoardPlacementPreview({
  session,
  board,
  existingCards,
  visibleWorld = null,
}) {
  if (!session?.target) return;
  const existingIds = new Set(existingCards.map(({ thought }) => thought.id));
  const sourcePlacements = session.sourcePositions.filter(
    ({ id }) => !existingIds.has(id),
  );
  const draftPositions = suggestBoardPlacementDraft({
    sourcePlacements,
    occupiedCards: existingCards.map(({ thought, position, width, height }) => ({
      id: thought.id,
      ...position,
      width,
      height,
    })),
    viewport: visibleWorld || boardPlacementDefaultWorld(),
    cardWidth: boardGeometry.cardWidth,
    cardHeight: boardGeometry.cardHeight,
    gap: BOARD_INSERTION_GAP,
  });
  const draftById = new Map(draftPositions.map((position) => [position.id, position]));
  const draftCards = session.thoughtIds.flatMap((thoughtId) => {
    const thought = getThoughtById(thoughtId);
    const position = draftById.get(thoughtId);
    return thought && position ? [{ thought, position }] : [];
  });
  const visibleIds = new Set([
    ...existingIds,
    ...draftCards.map(({ thought }) => thought.id),
  ]);
  const edges = flattenConnections(thoughts).filter(({ sourceId, targetId }) => (
    visibleIds.has(sourceId) && visibleIds.has(targetId)
  ));

  boardPlacementSession = updateBoardPlacementDraft(session, draftPositions);
  closeSpacesOverview({ restoreFocus: false, preservePurpose: true });
  boardPlacementView.open({
    board,
    existingCards,
    draftCards,
    edges,
    geometry: boardGeometry,
    selectedCount: session.thoughtIds.length,
    operation: session.operation,
    visibleWorld,
    preexistingTargetIds: session.preexistingTargetIds,
    confirmWithoutDraft: (
      session.operation === BoardPlacementOperation.MOVE
      && session.preexistingTargetIds.length > 0
    ),
  });
}

function openBoardPlacementTarget(targetBoardId) {
  if (!boardPlacementSession || targetBoardId === boardPlacementSession.sourceBoardId) return;

  const nextSession = setBoardPlacementTarget(boardPlacementSession, {
    kind: BoardPlacementTargetKind.EXISTING,
    boardId: targetBoardId,
  }, thoughts);
  if (nextSession?.target?.boardId !== targetBoardId) return;

  openBoardPlacementPreview({
    session: nextSession,
    board: getSpace(targetBoardId),
    existingCards: boardPlacementCards(targetBoardId),
    visibleWorld: boardPlacementVisibleWorld(targetBoardId),
  });
}

function openNewBoardPlacementTarget() {
  if (
    !boardPlacementSession
    || !auth
    || blockEditsDuringAccountSync()
  ) return;

  const title = nextBoardTitle();
  const nextSession = setBoardPlacementTarget(boardPlacementSession, {
    kind: BoardPlacementTargetKind.NEW,
    title,
  }, thoughts);
  if (nextSession?.target?.kind !== BoardPlacementTargetKind.NEW) return;

  openBoardPlacementPreview({
    session: nextSession,
    board: { label: title },
    existingCards: [],
  });
}

function refreshBoardAfterPlacement(changedThoughtIds) {
  initializeThoughtVisibility();
  changedThoughtIds.forEach((thoughtId) => {
    const thought = getThoughtById(thoughtId);
    if (!thought) return;
    if (isCanvasSpace(activeSpaceId) && hasCanvasPlacement(thought, activeSpaceId)) {
      applyCanvasPlacement(thought);
    }
    renderThought(thought);
  });
  rebuildConnectionLayer();
  updateUi();
}

async function undoBoardPlacement(session, changes) {
  if (blockEditsDuringAccountSync()) {
    hideBoardActionMessage();
    return;
  }

  try {
    const result = await boardMutationService.applyPlacements(
      changes.map(({ thoughtId }) => thoughtId),
      () => buildBoardPlacementUndoBatchChanges(session, changes, thoughts),
    );
    mergeServerThoughts(result.thoughts);
    refreshBoardAfterPlacement(changes.map(({ thoughtId }) => thoughtId));
    hideBoardActionMessage();
    announce('Board placement undone.');
  } catch (error) {
    if (error.status === 409) mergeServerThoughts(error.payload?.current);
    announce(`Could not undo Board placement: ${error.message}`);
  }
}

async function commitBoardPlacement(draftPositions) {
  if (
    !boardPlacementSession
    || boardPlacementCommitInFlight
    || blockEditsDuringAccountSync()
  ) return;

  boardPlacementCommitInFlight = true;
  boardPlacementView.setBusy(true);
  boardPlacementView.setError('');
  try {
    let session = updateBoardPlacementDraft(boardPlacementSession, draftPositions);

    if (session.target?.kind === BoardPlacementTargetKind.NEW) {
      const board = await createBoardRecord(
        session.target.title,
        workspaceIdForBoardCreation(),
      );
      applyBoardRecords([...boards, board]);
      session = resolveBoardPlacementTarget(session, board.id);
      boardPlacementSession = session;
    }

    const targetBoardId = session.target?.boardId;
    if (!targetBoardId) {
      boardPlacementView.close();
      boardPlacementSession = null;
      spacesOverviewPurpose = 'navigation';
      announce('These cards are already on that Board.');
      return;
    }

    let changes = [];
    const result = await boardMutationService.applyPlacements(
      session.thoughtIds,
      () => {
        changes = planBoardPlacementCommit(session, thoughts);
        return buildBoardPlacementBatchChanges(session, changes, thoughts);
      },
    );
    if (!changes.length) {
      boardPlacementView.close();
      boardPlacementSession = null;
      spacesOverviewPurpose = 'navigation';
      announce('These cards are already on that Board.');
      return;
    }

    mergeServerThoughts(result.thoughts);
    refreshBoardAfterPlacement(changes.map(({ thoughtId }) => thoughtId));
    boardPlacementView.close();
    boardPlacementSession = null;
    spacesOverviewPurpose = 'navigation';

    const targetName = getSpace(targetBoardId)?.label || 'Board';
    const count = session.thoughtIds.length;
    const verb = session.operation === BoardPlacementOperation.MOVE ? 'Moved' : 'Placed';
    showBoardActionMessage(
      `${verb} ${count} ${count === 1 ? 'card' : 'cards'} to “${targetName}”`,
      {
        onView: () => navigateToSpace(targetBoardId),
        onUndo: () => undoBoardPlacement(session, changes),
        undoKind: 'placement',
        duration: 15_000,
      },
    );
    announce(`${verb} ${count} ${count === 1 ? 'card' : 'cards'} to ${targetName}.`);
  } catch (error) {
    if (error.status === 409) mergeServerThoughts(error.payload?.current);
    boardPlacementView.setError(`Could not complete Board placement: ${error.message}`);
    announce(`Could not complete Board placement: ${error.message}`);
  } finally {
    boardPlacementCommitInFlight = false;
    boardPlacementView.setBusy(false);
  }
}

function cancelBoardPlacement() {
  if (boardPlacementCommitInFlight) return;
  const session = boardPlacementSession;
  boardPlacementView.close();
  if (viewMode === 'spaces') {
    closeSpacesOverview({ restoreFocus: false });
  }
  boardPlacementSession = null;
  spacesOverviewPurpose = 'navigation';
  restoreBoardPlacementSelection(session);
  announce('Board placement cancelled.');
}

function toggleBoardThoughtSelection(thought) {
  if (!boardSelection || !thought) return;
  boardSelection = toggleBoardSelectionSessionId(
    boardSelection,
    thought.id,
  );

  if (!usesBoardSelectionTool() && boardSelection.selectedIds.size === 0) {
    closeBoardSelection({ announceMessage: 'Selection cleared.' });
    return;
  }

  renderBoardSelectionUi();
  const count = boardSelection.selectedIds.size;
  announce(`${count} ${count === 1 ? 'card' : 'cards'} selected.`);
}

function removeThoughtFromBoardSelection(thoughtId) {
  const nextSelection = removeBoardSelectionSessionId(boardSelection, thoughtId);
  if (nextSelection === boardSelection) return false;

  boardSelection = nextSelection;
  if (!usesBoardSelectionTool() && boardSelection.selectedIds.size === 0) {
    closeBoardSelection({ announceMessage: null });
  } else {
    renderBoardSelectionUi();
  }
  return true;
}

function getBoardSelectionCards() {
  return getBoardThoughts().map((thought) => ({
    id: thought.id,
    x: thought.x,
    y: thought.y,
    width: boardGeometry.cardWidth,
    height: boardGeometry.cardHeight,
  }));
}

function getBoardUsableRect() {
  const canvasBounds = canvas.getBoundingClientRect();
  const activeSidePanel = sidePanelGroup.getActiveDialog();
  const boardInspectorVisible = (
    !thoughtInspectorStack.hidden
    && thoughtInspectorStack.dataset.mode === 'board'
  );

  return calculateBoardUsableRect({
    canvas: canvasBounds,
    topToolbar: topToolbar.getBoundingClientRect(),
    bottomDock: bottomDock.getBoundingClientRect(),
    leftPanel: (
      activeSidePanel?.open
      && activeSidePanel.dataset.presentation === 'palette'
    )
      ? activeSidePanel.getBoundingClientRect()
      : null,
    rightInspector: boardInspectorVisible
      ? thoughtInspectorStack.getBoundingClientRect()
      : null,
    margin: CANVAS_SPAWN_MARGIN,
  });
}

function getCanvasSpawnSafeArea() {
  return getBoardUsableRect();
}

function getBoardLogicalFootprint(x, y) {
  return {
    x,
    y,
    width: boardGeometry.cardWidth,
    height: boardGeometry.cardHeight,
  };
}

function getCanvasSpawnOverlap(candidate, thought, gap) {
  const left = Math.max(candidate.x - gap / 2, thought.x - gap / 2);
  const right = Math.min(
    candidate.x + candidate.width + gap / 2,
    thought.x + thought.width + gap / 2,
  );
  const top = Math.max(candidate.y - gap / 2, thought.y - gap / 2);
  const bottom = Math.min(
    candidate.y + candidate.height + gap / 2,
    thought.y + thought.height + gap / 2,
  );

  return Math.max(0, right - left) * Math.max(0, bottom - top);
}

function findCanvasSpawnPosition(thought) {
  const safeArea = getCanvasSpawnSafeArea();
  const bounds = canvas.getBoundingClientRect();
  const scale = canvasCamera.scale;
  const gap = getBoardSpawnGap(boardGeometry);
  const centre = clientPointToCanvasWorld(
    (safeArea.left + safeArea.right) / 2,
    (safeArea.top + safeArea.bottom) / 2,
  );
  const logicalSize = {
    width: boardGeometry.cardWidth,
    height: boardGeometry.cardHeight,
  };
  const occupied = thoughts
    .filter((item) => hasCanvasPlacement(item, activeSpaceId))
    .map((item) => getBoardLogicalFootprint(item.x, item.y));
  let bestCandidate = null;
  let smallestOverlap = Infinity;

  for (let ring = 0; ring <= CANVAS_SPAWN_MAX_RINGS; ring += 1) {
    for (let column = -ring; column <= ring; column += 1) {
      for (let row = -ring; row <= ring; row += 1) {
        if (Math.max(Math.abs(column), Math.abs(row)) !== ring) continue;

        const candidate = getBoardLogicalFootprint(
          centre.x - logicalSize.width / 2 + column * (logicalSize.width + gap),
          centre.y - logicalSize.height / 2 + row * (logicalSize.height + gap),
        );
        const screenLeft = bounds.left + canvasCamera.x + candidate.x * scale;
        const screenTop = bounds.top + canvasCamera.y + candidate.y * scale;
        const fitsSafeArea = (
          screenLeft >= safeArea.left
          && screenTop >= safeArea.top
          && screenLeft + candidate.width * scale <= safeArea.right
          && screenTop + candidate.height * scale <= safeArea.bottom
        );

        if (!fitsSafeArea) continue;

        const overlap = occupied.reduce(
          (total, item) => total + getCanvasSpawnOverlap(candidate, item, gap),
          0,
        );

        if (overlap === 0) return candidate;

        if (overlap < smallestOverlap) {
          smallestOverlap = overlap;
          bestCandidate = candidate;
        }
      }
    }
  }

  return bestCandidate || getBoardLogicalFootprint(
    centre.x - logicalSize.width / 2,
    centre.y - logicalSize.height / 2,
  );
}

function placeThoughtInVisibleCanvas(thought) {
  mountThoughtElement(thought);
  // Board collision coordinates use the server-owned fixed logical footprint,
  // so measure only after the Board class has set that footprint on the DOM.
  thought.element.classList.add('is-canvas-card');
  measureThought(thought);
  const position = findCanvasSpawnPosition(thought);
  const insertion = planBoardInsertion({
    candidate: {
      ...position,
      id: thought.id,
      width: boardGeometry.cardWidth,
      height: boardGeometry.cardHeight,
    },
    obstacles: thoughts
      .filter((item) => hasCanvasPlacement(item, activeSpaceId))
      .map((item) => ({
        id: item.id,
        x: item.x,
        y: item.y,
        width: boardGeometry.cardWidth,
        height: boardGeometry.cardHeight,
      })),
    gap: BOARD_INSERTION_GAP,
  });
  const displacedThoughts = insertion.moved
    .map(({ id, x, y }) => {
      const displaced = getThoughtById(id);
      if (!displaced) return null;

      displaced.x = Math.round(x);
      displaced.y = Math.round(y);
      displaced.vx = 0;
      displaced.vy = 0;
      displaced.rotation = 0;
      updateCanvasPlacement(displaced);
      renderThought(displaced);
      return displaced;
    })
    .filter(Boolean);

  thought.x = Math.round(insertion.position.x);
  thought.y = Math.round(insertion.position.y);
  thought.vx = 0;
  thought.vy = 0;
  thought.rotation = 0;

  updateCanvasPlacement(thought);
  showThought(thought);
  renderThought(thought);
  thought.element.style.visibility = '';
  return displacedThoughts;
}

function rebuildThoughtIndex() {
  thoughtsById = new Map(thoughts.map((thought) => [thought.id, thought]));
}

function registerThought(thought) {
  thoughts.push(thought);
  thoughtsById.set(thought.id, thought);
  return thought;
}

function unregisterThought(thought) {
  thoughts = thoughts.filter((item) => item !== thought);
  thoughtsById.delete(thought.id);
}

function getThoughtById(thoughtId) {
  return thoughtsById.get(thoughtId) || null;
}

function closeSpatialInspectorMenu() {
  spatialInspectorMenu.hidden = true;
  spatialInspectorMore.setAttribute('aria-expanded', 'false');
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall back for browsers that expose the API but deny direct access.
    }
  }

  const input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.append(input);
  input.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } finally {
    input.remove();
  }
  if (!copied) throw new Error('Clipboard copy was rejected.');
}

async function copySelectedBoardThoughts() {
  if (!hasBoardSelectionSession()) return;

  const selectedIds = boardSelection.selectedIds;
  const count = selectedIds.size;
  if (!count) return;

  const text = buildBoardSelectionText(getBoardThoughts(), selectedIds);
  if (!text) return;

  try {
    await copyTextToClipboard(text);
    const label = `${count} ${count === 1 ? 'card' : 'cards'}`;
    showBoardActionMessage(`${label} copied`);
    announce(`${label} copied to clipboard.`);
  } catch {
    announce('Could not copy selected cards.');
  }
}

function hasNativeCopyContext(target) {
  const editable = target instanceof Element
    && target.closest('input, textarea, [contenteditable="true"]');
  const selectedText = window.getSelection()?.toString();

  return Boolean(editable || selectedText);
}

async function copySelectedThoughtId() {
  const thought = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  if (!thought) return;

  closeSpatialInspectorMenu();
  try {
    await copyTextToClipboard(thought.id);
    announce('Thought ID copied.');
  } catch {
    announce('Could not copy the thought ID.');
  }
}

function openThoughtDeleteConfirmation(thought) {
  if (!thought || connectionEditor || magnetEditor) return;
  if (blockEditsDuringAccountSync()) return;
  if (deleteThoughtDialog.open) return;

  pendingThoughtDeletionId = thought.id;
  const presentation = getThoughtPresentation(thought);
  deleteThoughtMessage.textContent = (
    `Delete “${presentation.primaryText.slice(0, 120)}”? `
    + 'This removes it everywhere, including its connections.'
  );
  closeSpatialInspectorMenu();
  deleteThoughtDialog.showModal();
}

function handleThoughtConnectionAction(type, thoughtId) {
  const thought = getThoughtById(thoughtId);
  if (!thought) return;

  if (type === 'navigate') {
    if (isSpatialSpace(activeSpaceId)) {
      void navigateToSpatialThought(thoughtId, { focus: true });
      return;
    }

    if (
      isCanvasSpace(activeSpaceId)
      && hasCanvasPlacement(thought, activeSpaceId)
    ) {
      focusCanvasThought(thought);
    }
    return;
  }

  if (
    type === 'place'
    && isCanvasSpace(activeSpaceId)
    && !hasCanvasPlacement(thought, activeSpaceId)
  ) {
    addOneConnectedThoughtToBoard(selectedThoughtId, thoughtId);
  }
}

function renderThoughtConnections(thought, connectionIndex) {
  const boardMode = isCanvasSpace(activeSpaceId);
  const items = connectionIndex
    .getNeighbours(thought.id)
    .map(({ thoughtId, direction }) => {
      const connectedThought = getThoughtById(thoughtId);
      if (!connectedThought) return null;

      const placedOnBoard = (
        boardMode
        && hasCanvasPlacement(connectedThought, activeSpaceId)
      );

      return {
        thoughtId,
        direction,
        text: getThoughtPresentation(connectedThought).primaryText,
        kind: getThoughtKnowledgeKind(connectedThought),
        resolved: isThoughtResolved(connectedThought),
        ...getThoughtConnectionActionState({ boardMode, placedOnBoard }),
      };
    })
    .filter(Boolean);

  thoughtConnectionsList.render(items, {
    disabled: Boolean(connectionEditor || magnetEditor),
  });
}

function renderSpatialLinkSuggestions(thought, connectionIndex) {
  spatialInspectorSuggestionList.replaceChildren();

  const canShowSuggestions = Boolean(
    thought
    && isSpatialSpace(activeSpaceId)
    && !connectionEditor
    && !magnetEditor,
  );

  if (!canShowSuggestions) {
    spatialInspectorSuggestions.hidden = true;
    return;
  }

  const suggestions = getSpatialLinkSuggestions(
    thoughts,
    thought.id,
    connectionIndex,
  );
  if (!suggestions.length) {
    spatialInspectorSuggestions.hidden = true;
    return;
  }

  suggestions.forEach(({ parent, linked }) => {
    const presentation = getThoughtPresentation(parent);
    const row = document.createElement('div');
    const relation = document.createElement('span');
    const label = document.createElement('span');
    const button = document.createElement('button');

    row.className = 'spatial-inspector-suggestion';
    relation.className = 'spatial-inspector-suggestion-relation';
    relation.textContent = 'Magnetic parent';
    label.className = 'spatial-inspector-suggestion-text';
    label.textContent = presentation.primaryText;

    button.type = 'button';
    button.textContent = linked ? 'Linked' : 'Link';
    button.disabled = linked;

    if (linked) {
      button.setAttribute('aria-label', `Already linked with ${presentation.primaryText}`);
    } else {
      button.setAttribute('aria-label', `Link to magnetic parent ${presentation.primaryText}`);
      button.addEventListener('click', () => {
        // This starts the existing draft flow. No metadata changes until Done.
        openConnectionEditor(thought);
        if (connectionEditor?.sourceId !== thought.id) return;

        toggleConnectionCandidate(parent);
        announce('Suggested connection selected. Choose Done to save it.');
      });
    }

    row.append(relation, label, button);
    spatialInspectorSuggestionList.append(row);
  });

  spatialInspectorSuggestions.hidden = false;
}

function renderThoughtInspector() {
  renderSpatialScopeControls();
  const thought = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  const boardMode = isCanvasSpace(activeSpaceId);
  const spatialMode = isSpatialSpace(activeSpaceId);
  const visible = Boolean(
    thought
    && isThoughtAvailableInActiveSpace(thought)
    && viewMode !== 'spaces'
    && (boardMode || spatialMode),
  );

  thoughtInspectorStack.hidden = !visible;
  spatialInspector.hidden = !visible;
  scheduleChromeLayoutUpdate();
  if (!visible) {
    thoughtConnectionsList.clear();
    spatialInspectorSuggestions.hidden = true;
    closeSpatialInspectorMenu();
    return;
  }

  thoughtInspectorStack.dataset.mode = spatialMode ? 'spatial' : 'board';
  scheduleChromeLayoutUpdate();

  const kind = getThoughtKnowledgeKind(thought);
  const presentation = getThoughtPresentation(thought);
  renderKnowledgeKindTrigger(spatialInspectorKind, kind, {
    resolved: isThoughtResolved(thought),
  });
  spatialInspectorKindLabel.textContent = getKnowledgeKindLabel(kind);
  const inlineHrefs = renderThoughtTextLinks(
    spatialInspectorText,
    thought.text,
  );
  const visibleResources = presentation.resources.filter((resource) => {
    const normalizedHref = normalizeHttpUrl(resource.href);
    return !normalizedHref || !inlineHrefs.has(normalizedHref);
  });
  renderWebResourceLinks(spatialInspectorResources, visibleResources);

  const anchored = hasAnchor(thought);
  const editingConnections = Boolean(connectionEditor);
  const actionsDisabled = editingConnections || Boolean(magnetEditor);
  spatialInspectorMore.disabled = actionsDisabled;
  spatialInspectorAnchor.disabled = actionsDisabled;
  spatialInspectorOpenMap.disabled = actionsDisabled;
  spatialInspectorAddRelated.disabled = actionsDisabled;
  spatialInspectorConnect.disabled = editingConnections;
  spatialInspectorEdit.disabled = editingConnections;
  spatialInspectorPin.disabled = editingConnections;
  if (actionsDisabled) closeSpatialInspectorMenu();

  spatialInspectorAnchor.classList.toggle('is-active', anchored);
  spatialInspectorAnchor.title = anchored ? 'Remove from Anchors' : 'Add to Anchors';
  spatialInspectorAnchor.setAttribute('aria-label', spatialInspectorAnchor.title);
  spatialInspectorAnchor.setAttribute('aria-pressed', String(anchored));

  const connectionIndex = buildConnectionIndex(thoughts);
  renderThoughtConnections(thought, connectionIndex);

  if (!spatialMode) {
    spatialInspectorSuggestions.hidden = true;
    return;
  }

  renderSpatialLinkSuggestions(thought, connectionIndex);
  spatialFocusButton.disabled = !canFocusSelectedSpatialThought();
  spatialBackButton.disabled = !canNavigateSpatialBack();

  const pinned = getSpatialPlacement(thought, activeSpaceId)?.pinned === true;
  spatialInspectorPin.hidden = isSpatialLandscapeMode(spatialLayoutMode);
  spatialInspectorPin.textContent = pinned ? 'Unpin position' : 'Pin position';
  spatialInspectorPin.setAttribute('aria-pressed', String(pinned));
}

function getConnectionMapNodeIds(session) {
  return [...session.visibleIds];
}

function hasExactThoughtText(source, text) {
  const candidate = text.trim();
  if (!candidate) return false;

  return source.some((thought) => thought.text.trim().localeCompare(
    candidate,
    undefined,
    { sensitivity: 'accent' },
  ) === 0);
}

function getConnectionMapEdges(session) {
  return session.draft.getEdges(session.visibleIds);
}

function getConnectionMapInitialPositions(session) {
  const nodeIds = getConnectionMapNodeIds(session);
  const rootX = -boardGeometry.cardWidth / 2;
  const rootY = -boardGeometry.cardHeight / 2;
  const neighbours = nodeIds.filter((id) => id !== session.rootId);
  const positions = [{ id: session.rootId, x: rootX, y: rootY }];
  let offset = 0;

  for (let ring = 1; offset < neighbours.length; ring += 1) {
    const capacity = ring * 6;
    const ringIds = neighbours.slice(offset, offset + capacity);
    const radius = ring * (
      boardGeometry.cardWidth + boardGeometry.gap - 4
    );

    ringIds.forEach((id, index) => {
      const angle = ringIds.length === 1
        ? 0
        : index / ringIds.length * Math.PI * 2;
      positions.push({
        id,
        x: Math.round(rootX + Math.cos(angle) * radius),
        y: Math.round(rootY + Math.sin(angle) * radius),
      });
    });
    offset += ringIds.length;
  }

  const cards = positions.map(({ id, x, y }) => ({
    id,
    x,
    y,
    width: boardGeometry.cardWidth,
    height: boardGeometry.cardHeight,
    fixed: id === session.rootId,
  }));

  return calculateBoardGraphLayout({
    cards,
    connections: getConnectionMapEdges(session),
    geometry: boardGeometry,
    layoutGap: boardGeometry.gap,
    density: 0.7,
  });
}

function renderConnectionMap() {
  const session = connectionMapSession;
  if (!session) return;

  const root = getThoughtById(session.rootId);
  if (!root) {
    closeConnectionMap();
    return;
  }

  const mapThoughts = thoughts;
  const createText = session.query.trim();

  const selectedTargetIds = new Set(
    session.editor
      ? session.draft.getOutgoingTargetIds(session.editor.sourceId)
      : [],
  );
  const results = session.query.trim()
    ? findConnectionSearchResults(mapThoughts, {
        sourceId: session.rootId,
        query: session.query,
        limit: 20,
      })
        .filter((thought) => thought.id !== session.editor?.sourceId)
        .map((thought) => ({
          thought,
          selected: selectedTargetIds.has(thought.id),
        }))
    : [];

  const nodes = getConnectionMapNodeIds(session)
    .map(getThoughtById)
    .filter(Boolean)
    .map((thought) => ({
      thought,
      root: thought.id === session.rootId,
      editing: Boolean(session.editor),
      connectionSource: thought.id === session.editor?.sourceId,
      connectionSelected: selectedTargetIds.has(thought.id),
      hiddenConnectionCount: session.draft.getHiddenNeighbourIds(
        thought.id,
        session.visibleIds,
      ).length,
      spawnAnchorId: session.spawnAnchorById.get(thought.id) || null,
    }));

  const editorSource = session.editor
    ? getThoughtById(session.editor.sourceId)
    : null;

  connectionMapView.render({
    nodes,
    edges: getConnectionMapEdges(session),
    results,
    createProposal: (
      createText && !hasExactThoughtText(mapThoughts, createText)
        ? { text: createText, kind: session.createKind }
        : null
    ),
    editor: editorSource ? {
      sourceText: getThoughtPresentation(editorSource).primaryText,
      selectedCount: selectedTargetIds.size,
    } : null,
    query: session.query,
    saveBoardVisible: Boolean(auth),
    savingBoard: connectionMapBoardSaveInFlight,
  });
}

function openConnectionMap(rootId) {
  if (!isSpatialSpace(activeSpaceId)) return;
  if (connectionEditor || magnetEditor || thoughtEditor.isOpen()) return;
  if (blockEditsDuringAccountSync()) return;

  const root = getThoughtById(rootId);
  if (!root) return;

  closeSpatialInspectorMenu();
  connectionMapCreateLinkFields.reset();
  const draft = createConnectionMapDraft(thoughts, rootId);
  connectionMapSession = {
    rootId,
    visibleIds: new Set(
      draft.getNeighbourhoodIds(rootId, CONNECTION_MAP_INITIAL_DEPTH),
    ),
    spawnAnchorById: new Map(),
    createKind: KnowledgeKind.THOUGHT,
    editor: null,
    query: '',
    draft,
  };
  spatialView?.deactivate();
  connectionMapView.open({
    nextRootId: rootId,
    initialPositions: getConnectionMapInitialPositions(connectionMapSession),
  });
  renderConnectionMap();
  announce('Connection map opened. Select a thought to edit its direction.');
}

function closeConnectionMap() {
  if (!connectionMapSession || connectionMapBoardSaveInFlight) return;

  finishConnectionMapEditing({ render: false });
  knowledgeKindPicker.close();
  connectionMapCreateLinkFields.reset();
  connectionMapSession = null;
  connectionMapView.close();
  if (isSpatialSpace(activeSpaceId)) {
    refreshSpatialGraph();
    spatialView?.activate();
    spatialView?.setSelectedThought(selectedThoughtId);
    renderThoughtInspector();
  }
}

async function saveConnectionMapAsBoard() {
  const session = connectionMapSession;
  if (!session || session.editor || connectionMapBoardSaveInFlight) return;
  if (!auth) {
    announce('Sign in to save this layout as a Board.');
    return;
  }
  if (blockEditsDuringAccountSync()) return;
  if (!isCloudMode()) {
    announce('Wait until your thoughts finish loading, then try again.');
    return;
  }

  const layout = connectionMapView.getLayoutSnapshot()
    .filter(({ id }) => session.visibleIds.has(id) && getThoughtById(id));
  const rootPosition = layout.find(({ id }) => id === session.rootId);
  if (!rootPosition) return;
  // Translation preserves the temporary layout while keeping its root visible
  // when this Board is opened in a browser without a saved camera position.
  const positions = layout.map(({ id, x, y }) => ({
    id,
    x: x - rootPosition.x + 160,
    y: y - rootPosition.y + 160,
  }));

  const root = getThoughtById(session.rootId);
  const rootTitle = getThoughtPresentation(root).primaryText.trim().split('\n')[0].trim();
  const title = rootTitle.length > 80 ? `${rootTitle.slice(0, 79).trimEnd()}…` : rootTitle;
  const accountId = auth.id;
  connectionMapBoardSaveInFlight = true;
  renderConnectionMap();

  try {
    const board = await createBoardRecord(title || nextBoardTitle());
    if (auth?.id !== accountId) throw new Error('The signed-in account changed.');

    positions.forEach(({ id, x, y }) => {
      const thought = getThoughtById(id);
      thought.meta = withCanvasPlacement(thought.meta, board.id, { x, y });
    });
    saveThoughts();
    positions.forEach(({ id }) => enqueueThoughtMetaPatch(getThoughtById(id), ['canvas']));

    applyBoardRecords([...boards, board]);
    connectionMapBoardSaveInFlight = false;
    closeConnectionMap();
    navigateToSpace(board.id);
    fitBoardCameraToPositions(positions);
    announce(`Saved ${positions.length} thoughts to “${board.title}”.`);
  } catch (error) {
    announce(`Could not save Board: ${error.message}`);
  } finally {
    connectionMapBoardSaveInFlight = false;
    if (connectionMapSession === session) renderConnectionMap();
  }
}

function fitBoardCameraToPositions(positions) {
  const safe = getCanvasSpawnSafeArea();
  const bounds = canvas.getBoundingClientRect();
  const minX = Math.min(...positions.map(({ x }) => x));
  const minY = Math.min(...positions.map(({ y }) => y));
  const maxX = Math.max(...positions.map(({ x }) => x + boardGeometry.cardWidth));
  const maxY = Math.max(...positions.map(({ y }) => y + boardGeometry.cardHeight));
  const padding = 36;
  const scale = Math.min(MAX_CANVAS_SCALE, Math.max(MIN_CANVAS_SCALE, Math.min(
    (safe.right - safe.left - padding * 2) / (maxX - minX),
    (safe.bottom - safe.top - padding * 2) / (maxY - minY),
  )));

  canvasCamera = {
    x: (safe.left + safe.right) / 2 - bounds.left - (minX + maxX) / 2 * scale,
    y: (safe.top + safe.bottom) / 2 - bounds.top - (minY + maxY) / 2 * scale,
    scale,
  };
  renderCanvasCamera();
  saveCanvasCamera();
}

function expandConnectionMapBranch(sourceId) {
  const session = connectionMapSession;
  if (!session || !session.visibleIds.has(sourceId)) return;

  const hiddenIds = session.draft.getHiddenNeighbourIds(
    sourceId,
    session.visibleIds,
  );
  if (!hiddenIds.length) return;

  hiddenIds.forEach((thoughtId) => {
    session.visibleIds.add(thoughtId);
    session.spawnAnchorById.set(thoughtId, sourceId);
  });
  renderConnectionMap();
  announce(`${hiddenIds.length} connected ${hiddenIds.length === 1 ? 'thought' : 'thoughts'} revealed.`);
}

function hideConnectionMapThought(thoughtId) {
  const session = connectionMapSession;
  if (!session || session.editor || thoughtId === session.rootId) return;
  if (!session.visibleIds.delete(thoughtId)) return;

  session.spawnAnchorById.delete(thoughtId);
  renderConnectionMap();
  announce('Thought hidden from this view.');
}

function selectConnectionMapSearchThought(thoughtId) {
  const session = connectionMapSession;
  if (!session || !getThoughtById(thoughtId)) return;

  const wasVisible = session.visibleIds.has(thoughtId);
  session.visibleIds.add(thoughtId);
  if (!wasVisible) session.spawnAnchorById.set(thoughtId, session.rootId);
  connectionMapCreateLinkFields.reset();
  session.query = '';
  if (
    session.editor
    && thoughtId !== session.editor.sourceId
  ) {
    const changed = toggleConnectionMapTarget(thoughtId);
    if (changed) connectionMapView.revealThought(thoughtId);
    return;
  }
  renderConnectionMap();
  connectionMapView.revealThought(thoughtId);
}

function toggleConnectionMapTarget(thoughtId) {
  const session = connectionMapSession;
  const sourceId = session?.editor?.sourceId;
  if (!sourceId || thoughtId === sourceId) return false;

  const selectedTargetIds = new Set(session.draft.getOutgoingTargetIds(sourceId));
  if (selectedTargetIds.has(thoughtId)) selectedTargetIds.delete(thoughtId);
  else selectedTargetIds.add(thoughtId);

  if (!session.draft.setOutgoingTargetIds(sourceId, selectedTargetIds)) {
    announce(`A thought can have up to ${MAX_CONNECTIONS_PER_THOUGHT} outgoing connections.`);
    return false;
  }

  renderConnectionMap();
  return true;
}

function handleConnectionMapAction(thoughtId) {
  const session = connectionMapSession;
  if (!session || !session.visibleIds.has(thoughtId)) return;

  if (!session.editor) {
    session.editor = { sourceId: thoughtId };
    renderConnectionMap();
    announce('Choose connection targets on the temporary Board.');
    return;
  }

  if (session.editor.sourceId === thoughtId) {
    finishConnectionMapEditing();
    return;
  }

  toggleConnectionMapTarget(thoughtId);
}

function finishConnectionMapEditing({ render = true } = {}) {
  const session = connectionMapSession;
  if (!session?.editor) return;

  const changedThoughts = session.draft.getChanges()
    .map(({ sourceId, targetIds }) => {
      const source = getThoughtById(sourceId);
      if (!source) return null;
      return reconcileConnections(source, targetIds).changed ? source : null;
    })
    .filter(Boolean);
  persistConnectionChanges(changedThoughts);
  session.editor = null;
  if (getThoughtById(session.rootId)) {
    session.draft = createConnectionMapDraft(thoughts, session.rootId);
  }
  if (render) renderConnectionMap();
  if (changedThoughts.length) announce('Connections updated.');
}

function changeConnectionMapQuery(query) {
  if (!connectionMapSession) return;
  if (!query.trim()) connectionMapCreateLinkFields.reset();
  connectionMapSession.query = query;
  renderConnectionMap();
}

function openConnectionMapCreateKindPicker(trigger) {
  const session = connectionMapSession;
  if (!session) return;

  if (knowledgeKindPicker.isOpenFor(trigger)) {
    knowledgeKindPicker.close({ restoreFocus: true });
    return;
  }

  knowledgeKindPicker.close();
  knowledgeKindEditor = { mode: 'connection-map-create' };
  knowledgeKindPicker.openFor({
    trigger,
    value: session.createKind,
    onSelect(kind) {
      if (!connectionMapSession) return;
      connectionMapSession.createKind = kind;
      renderConnectionMap();
      announce(`New knowledge type: ${getKnowledgeKindLabel(kind)}.`);
    },
  });
}

function openConnectionMapThoughtKindPicker(thoughtId, trigger) {
  const thought = getThoughtById(thoughtId);
  if (!connectionMapSession?.visibleIds.has(thoughtId) || !thought) return;
  openThoughtKnowledgeKindPicker(thought, trigger);
}

function editConnectionMapThought(thoughtId) {
  const thought = getThoughtById(thoughtId);
  if (!connectionMapSession?.visibleIds.has(thoughtId) || !thought) return;
  startThoughtTextEditing(thought, { origin: 'connection-map' });
}

function createConnectionMapThought(rawText) {
  const session = connectionMapSession;
  const text = rawText.trim();
  if (!session || !text) return false;

  const draft = createThoughtDraft(null, { kind: session.createKind });
  draft.text = text;
  draft.links = connectionMapCreateLinkFields.getValue();
  const validation = validateThoughtDraft(draft, {
    maximumTextLength: MAX_THOUGHT_TEXT_LENGTH,
  });
  if (!validation.valid) {
    announce(validation.message);
    return false;
  }
  if (blockEditsDuringAccountSync()) return false;
  if (thoughts.length >= MAX_THOUGHTS) {
    announce(`You can keep up to ${MAX_THOUGHTS} thoughts.`);
    return false;
  }
  if (hasExactThoughtText(thoughts, text)) {
    announce('A thought with this text already exists.');
    return false;
  }

  const sourceId = session.editor?.sourceId || null;
  const sourceTargetIds = sourceId
    ? new Set(session.draft.getOutgoingTargetIds(sourceId))
    : null;
  if (
    sourceTargetIds
    && sourceTargetIds.size >= MAX_CONNECTIONS_PER_THOUGHT
  ) {
    announce(`A thought can have up to ${MAX_CONNECTIONS_PER_THOUGHT} outgoing connections.`);
    return false;
  }

  const contentPatch = createThoughtContentPatch(draft);
  const thoughtId = crypto.randomUUID();
  const thought = createThoughtRecord(contentPatch.text, {
    id: thoughtId,
    createdAt: Date.now(),
    meta: mergeMetaPatch({}, contentPatch.meta_patch),
  });
  registerThought(thought);
  session.visibleIds.add(thought.id);
  session.spawnAnchorById.set(thought.id, sourceId || session.rootId);

  if (sourceTargetIds) {
    sourceTargetIds.add(thought.id);
    const source = getThoughtById(sourceId);
    if (source) reconcileConnections(source, sourceTargetIds);
  }

  rebuildMagnetComponents();
  rebuildConnectionLayer();
  updateUi();
  saveThoughts();
  if (isCloudMode()) {
    enqueueThoughtCreate(thought);
    if (sourceId) {
      const source = getThoughtById(sourceId);
      if (source) enqueueThoughtMetaPatch(source, ['connections']);
    }
  }
  session.draft = createConnectionMapDraft(thoughts, session.rootId);
  connectionMapCreateLinkFields.reset();
  session.query = '';
  renderConnectionMap();
  announce('New thought added.');
  return true;
}

function toggleSpatialPositionPin() {
  if (!isSpatialSpace(activeSpaceId) || !selectedThoughtId) return;
  if (isSpatialLandscapeMode(spatialLayoutMode)) return;
  if (blockEditsDuringAccountSync()) return;
  const thought = getThoughtById(selectedThoughtId);
  if (!thought) return;

  const pinned = getSpatialPlacement(thought, activeSpaceId)?.pinned === true;
  if (pinned) {
    thought.meta = withoutSpatialPlacement(thought.meta, activeSpaceId);
    spatialView?.setThoughtPinned(thought.id, false);
  } else {
    const position = spatialView?.setThoughtPinned(thought.id, true)
      || spatialView?.getThoughtPosition(thought.id);
    if (!position) return;
    thought.meta = withSpatialPlacement(thought.meta, activeSpaceId, {
      ...position,
      pinned: true,
    });
  }

  saveThoughts();
  if (isCloudMode()) enqueueThoughtMetaPatch(thought, ['spatial']);
  renderThoughtInspector();
  announce(pinned ? 'Spatial position released.' : 'Spatial position pinned.');
}

function selectThought(thought) {
  selectedThoughtId = thought.id;
  getMountedThoughts().forEach((item) => {
    item.element.classList.toggle('is-selected', item.id === selectedThoughtId);
  });
  spatialView?.setSelectedThought(selectedThoughtId);
  renderThoughtInspector();
  if (isCanvasSpace(activeSpaceId)) scheduleCanvasMinimapRender();
}

function clearThoughtSelection() {
  selectedThoughtId = null;
  getMountedThoughts().forEach((thought) => thought.element.classList.remove('is-selected'));
  spatialView?.setSelectedThought(null);
  closeSpatialInspectorMenu();
  renderThoughtInspector();
  if (isCanvasSpace(activeSpaceId)) scheduleCanvasMinimapRender();
}

function getPersistedMagnetParents(thought) {
  return normalizeMagnetParents(thought.meta?.magnet, MAX_THOUGHTS);
}

function getPersistedMagnetChildren(parentId) {
  return thoughts.filter(
    (thought) => getPersistedMagnetParents(thought).some(
      (relation) => relation.parentId === parentId,
    ),
  );
}

function isPersistedMagnetParent(thought) {
  return getPersistedMagnetChildren(thought.id).length > 0;
}

function writeMagnetParents(thought, parents) {
  thought.meta = { ...(thought.meta || {}) };
  const magnet = magnetMetaFromParents(parents);
  if (magnet) thought.meta.magnet = magnet;
  else delete thought.meta.magnet;
}

function getEffectiveMagnetParents(thought) {
  const stored = getPersistedMagnetParents(thought);
  if (!magnetEditor || thought.id === magnetEditor.parentId) return stored;

  const otherParents = stored.filter(
    (relation) => relation.parentId !== magnetEditor.parentId,
  );

  if (magnetEditor.selectedChildIds.has(thought.id)) {
    return [...otherParents, {
      parentId: magnetEditor.parentId,
      slot: magnetEditor.slots.get(thought.id) ?? 0,
    }];
  }

  return otherParents;
}

function getEffectiveMagnetRelations() {
  return thoughts.flatMap((child) => getEffectiveMagnetParents(child).map(
    (relation) => ({ ...relation, childId: child.id }),
  )).filter((relation) => getThoughtById(relation.parentId));
}

function rebuildMagnetComponents({ preserveVisibility = true } = {}) {
  const previousStateByThoughtId = new Map();
  if (preserveVisibility) {
    componentByThoughtId.forEach((component, thoughtId) => {
      const state = visibilityStates.get(component.id);
      if (state) previousStateByThoughtId.set(thoughtId, { ...state });
    });
  }

  magnetComponents = buildHierarchyComponents(
    thoughts.map((thought) => thought.id),
    getEffectiveMagnetRelations(),
  );
  componentByThoughtId.clear();
  magnetComponents.forEach((component) => {
    component.memberIds.forEach((thoughtId) => {
      componentByThoughtId.set(thoughtId, component);
    });
  });
  magnetPhysics.syncTopology({
    thoughts,
    relations: getEffectiveMagnetRelations(),
    hierarchyComponents: magnetComponents,
  });
  cachedFlowVisibleTarget = null;
  flowScene.invalidate();
  refreshFlowHoveredComponents();

  if (!preserveVisibility) return;
  visibilityStates.clear();
  magnetComponents.forEach((component) => {
    const previousStates = component.memberIds
      .map((thoughtId) => previousStateByThoughtId.get(thoughtId))
      .filter(Boolean);
    if (!previousStates.length) return;

    visibilityStates.set(component.id, {
      status: previousStates.some((state) => state.status !== 'dormant')
        ? 'visible'
        : 'dormant',
      lastVisibleAt: Math.min(...previousStates.map((state) => state.lastVisibleAt || 0)),
    });
  });
}

function getMagnetComponent(thought) {
  return componentByThoughtId.get(thought.id) || null;
}

function getMagnetComponentMembers(component) {
  return component?.memberIds.map(getThoughtById).filter(Boolean) || [];
}

function isThoughtAvailableInActiveSpace(thought) {
  return isThoughtAvailableInSpace(thought, activeSpaceId);
}

function isMagnetComponentAvailableInActiveSpace(component) {
  return getMagnetComponentMembers(component).every(isThoughtAvailableInActiveSpace);
}

function isMagnetComponentPinned(component) {
  return getMagnetComponentMembers(component).some(
    (thought) => thought.pinned && isThoughtAvailableInActiveSpace(thought),
  );
}

function wouldCreateMagnetCycle(parentId, childId) {
  return wouldCreateHierarchyCycle(parentId, childId, (thoughtId) => {
    const thought = getThoughtById(thoughtId);
    return thought ? getEffectiveMagnetParents(thought) : [];
  });
}

function firstAvailableMagnetSlot(selectedIds, slots) {
  const usedSlots = new Set(
    [...selectedIds]
      .map((thoughtId) => slots.get(thoughtId))
      .filter(Number.isInteger),
  );
  let slot = 0;
  while (usedSlots.has(slot)) slot += 1;
  return slot;
}

function repairMagnetRelations() {
  const byId = new Map(thoughts.map((thought) => [thought.id, thought]));
  const acceptedParentsByChild = new Map();
  const usedSlotsByParent = new Map();
  const changed = new Set();

  [...thoughts]
    .sort((first, second) => validCreatedAt(first.createdAt) - validCreatedAt(second.createdAt))
    .forEach((thought) => {
      const previousMagnet = thought.meta?.magnet || null;
      const acceptedParents = [];

      getPersistedMagnetParents(thought).forEach((relation) => {
        const parent = byId.get(relation.parentId);
        if (
          !parent
          || parent === thought
          || parent.pinned
          || thought.pinned
        ) return;

        const createsCycle = wouldCreateHierarchyCycle(
          relation.parentId,
          thought.id,
          (thoughtId) => acceptedParentsByChild.get(thoughtId) || [],
        );
        if (createsCycle) return;

        if (!usedSlotsByParent.has(relation.parentId)) {
          usedSlotsByParent.set(relation.parentId, new Set());
        }
        const usedSlots = usedSlotsByParent.get(relation.parentId);
        let slot = relation.slot;
        while (usedSlots.has(slot)) slot += 1;
        if (slot >= MAX_THOUGHTS) return;
        usedSlots.add(slot);
        acceptedParents.push({ parentId: relation.parentId, slot });
      });

      acceptedParentsByChild.set(thought.id, acceptedParents);
      const nextMagnet = magnetMetaFromParents(acceptedParents);
      if (JSON.stringify(previousMagnet) === JSON.stringify(nextMagnet)) return;
      writeMagnetParents(thought, acceptedParents);
      changed.add(thought);
    });

  return [...changed];
}

function normalizedLayout(thought) {
  const bounds = canvas.getBoundingClientRect();
  const availableWidth = Math.max(1, bounds.width - thought.width);
  const availableHeight = Math.max(
    1,
    bounds.height - RESERVED_BOTTOM_SPACE - thought.height,
  );
  const normalize = (value) => Math.round(Math.min(1, Math.max(0, value)) * 1e6) / 1e6;

  return {
    version: 1,
    mode: 'normalized',
    spaceId: activeSpaceId,
    x: normalize(thought.x / availableWidth),
    y: normalize(thought.y / availableHeight),
  };
}

function updatePinnedLayoutMeta(thought) {
  if (
    !isFlowSpace(activeSpaceId)
    || !thought.pinned
    || !isThoughtAvailableInActiveSpace(thought)
  ) return;

  thought.meta = {
    ...(thought.meta || {}),
    layout: normalizedLayout(thought),
  };
}

function applyPinnedLayout(thought) {
  const layout = thought.meta?.layout;
  if (
    !thought.pinned
    || layout?.version !== 1
    || layout?.mode !== 'normalized'
    || !Number.isFinite(layout.x)
    || !Number.isFinite(layout.y)
  ) {
    return false;
  }

  const bounds = canvas.getBoundingClientRect();
  const availableWidth = Math.max(0, bounds.width - thought.width);
  const availableHeight = Math.max(
    0,
    bounds.height - RESERVED_BOTTOM_SPACE - thought.height,
  );

  thought.x = Math.min(1, Math.max(0, layout.x)) * availableWidth;
  thought.y = Math.min(1, Math.max(0, layout.y)) * availableHeight;
  return true;
}

function serializeThoughtsForSync(source = thoughts) {
  const renderedThoughts = new Map(thoughts.map((thought) => [thought.id, thought]));

  return source.map((storedThought) => {
    const thought = renderedThoughts.get(storedThought.id) || storedThought;
    if (thought.pinned && thought.width && thought.height) {
      updatePinnedLayoutMeta(thought);
    }

    return {
      id: thought.id,
      text: thought.text,
      color: thought.color,
      is_pinned: thought.pinned,
      meta: thought.meta || {},
      created_at: validCreatedAt(thought.createdAt).toISOString(),
    };
  });
}

function validCreatedAt(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function normalizeThoughts(data) {
  if (!Array.isArray(data)) return [];

  return data
    .filter((thought) => typeof thought?.text === 'string')
    .slice(0, MAX_THOUGHTS)
    .map((thought) => ({
      id: thought.id || crypto.randomUUID(),
      text: thought.text.slice(0, MAX_THOUGHT_TEXT_LENGTH),
      color: thought.color || 'purple',
      x: Number.isFinite(thought.x) ? thought.x : 100,
      y: Number.isFinite(thought.y) ? thought.y : 100,
      vx: Number.isFinite(thought.vx) ? thought.vx : randomVelocity(),
      vy: Number.isFinite(thought.vy) ? thought.vy : randomVelocity(),
      rotation: Number.isFinite(thought.rotation) ? thought.rotation : randomBetween(-2.5, 2.5),
      pinned: Boolean(thought.pinned),
      revision: Number.isInteger(thought.revision) && thought.revision >= 0
        ? thought.revision
        : 0,
      meta: thought.meta && typeof thought.meta === 'object' && !Array.isArray(thought.meta)
        ? normalizeCanvasMeta(thought.meta)
        : {},
      createdAt: thought.createdAt || Date.now(),
    }));
}

function loadStoredThoughts(storageKey) {
  try {
    return normalizeThoughts(JSON.parse(localStorage.getItem(storageKey)));
  } catch {
    return [];
  }
}

function loadPendingThoughts(accountId) {
  try {
    return normalizeThoughts(JSON.parse(localStorage.getItem(pendingSyncStorageKey(accountId))));
  } catch {
    return [];
  }
}

function storePendingThoughts(accountId, source = thoughts) {
  localStorage.setItem(
    pendingSyncStorageKey(accountId),
    JSON.stringify(serializableThoughts(source)),
  );
}

function mergeThoughts(...groups) {
  const merged = new Map();
  groups.flat().forEach((thought) => merged.set(thought.id, thought));
  return [...merged.values()];
}

function saveThoughts() {
  if (!shouldPersistThoughtSnapshot({ authenticated: Boolean(auth) })) return true;

  const thoughtCount = thoughts.length;
  const startedAt = performance.now();

  try {
    const serialized = JSON.stringify(serializableThoughts());
    const serializedAt = performance.now();
    localStorage.setItem(STORAGE_KEY, serialized);
    const finishedAt = performance.now();
    const durationMs = finishedAt - startedAt;

    if (!applicationReady || durationMs >= 16) {
      pageLoadDiagnostics.mark('storage:thought-snapshot:write', {
        storageScope: 'guest',
        thoughtCount,
        characterCount: serialized.length,
        serializeDurationMs: Math.round((serializedAt - startedAt) * 10) / 10,
        writeDurationMs: Math.round((finishedAt - serializedAt) * 10) / 10,
        durationMs: Math.round(durationMs * 10) / 10,
        blocking: true,
      });
    }
    return true;
  } catch (error) {
    pageLoadDiagnostics.mark('storage:thought-snapshot:failed', {
      storageScope: 'guest',
      thoughtCount,
      ...pageLoadErrorDetails(error),
    });
    throw error;
  }
}

function scheduleSave() {
  if (auth) return;
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(saveThoughts, 350);
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function randomVelocity() {
  const velocity = randomBetween(11, 22);
  return Math.random() > 0.5 ? velocity : -velocity;
}

function getVisibilityState(value) {
  const component = value?.memberIds ? value : getMagnetComponent(value);
  if (!component) return { status: 'dormant', lastVisibleAt: Date.now() };

  let state = visibilityStates.get(component.id);
  if (!state) {
    state = { status: 'visible', lastVisibleAt: 0 };
    visibilityStates.set(component.id, state);
  }
  return state;
}

function isThoughtActive(thought) {
  if (!isThoughtAvailableInActiveSpace(thought)) return false;
  if (isCanvasSpace(activeSpaceId) || isSpatialSpace(activeSpaceId)) return true;
  const component = getMagnetComponent(thought);
  return isMagnetComponentPinned(component)
    || getVisibilityState(component).status !== 'dormant';
}

function getActiveThoughts() {
  return thoughts.filter(isThoughtActive);
}

function buildFlowSceneSnapshot() {
  const activeComponents = magnetComponents.filter((component) => (
    isMagnetComponentAvailableInActiveSpace(component)
    && (
      isMagnetComponentPinned(component)
      || getVisibilityState(component).status !== 'dormant'
    )
  ));
  const activeComponentIds = new Set();
  const activeThoughtIds = new Set();

  activeComponents.forEach((component) => {
    activeComponentIds.add(component.id);
    getMagnetComponentMembers(component).forEach((thought) => {
      activeThoughtIds.add(thought.id);
    });
  });

  if (!cachedFlowBounds) cachedFlowBounds = getPlayfieldBounds();
  if (cachedFlowVisibleTarget === null) {
    cachedFlowVisibleTarget = calculateVisibleTarget(cachedFlowBounds);
  }

  return {
    activeComponents,
    activeComponentIds,
    activeThoughtIds,
    bounds: cachedFlowBounds,
    visibleTarget: cachedFlowVisibleTarget,
  };
}

function refreshFlowHoveredComponents() {
  flowScene.clearHovered();
  if (!isFlowSpace(activeSpaceId)) return;

  getMountedThoughts().forEach((thought) => {
    if (!thought.element?.matches(':hover, :focus-within')) return;
    flowScene.setHovered(getMagnetComponent(thought)?.id, true);
  });
}

function getMountedThoughts() {
  return [...mountedThoughtsById.values()];
}

function shouldMountThought(thought) {
  if (isSpatialSpace(activeSpaceId)) return false;
  if (isCanvasSpace(activeSpaceId)) {
    return hasCanvasPlacement(thought, activeSpaceId);
  }
  return isThoughtActive(thought);
}

function syncMountedThoughtElement(thought) {
  if (shouldMountThought(thought)) mountThoughtElement(thought);
  else unmountThoughtElement(thought);
}

function syncMountedThoughtElements() {
  const mountedIds = new Set(mountedThoughtsById.keys());
  const { mountIds, unmountIds } = getThoughtMountDiff({
    thoughts,
    mountedIds,
    shouldMount: shouldMountThought,
  });

  unmountIds.forEach((thoughtId) => {
    const thought = getThoughtById(thoughtId);
    if (thought) unmountThoughtElement(thought);
  });
  mountIds.forEach((thoughtId) => {
    const thought = getThoughtById(thoughtId);
    if (thought) mountThoughtElement(thought);
  });
}

function getPlayfieldBounds() {
  const bounds = canvas.getBoundingClientRect();
  return {
    width: bounds.width,
    height: Math.max(0, bounds.height - RESERVED_BOTTOM_SPACE),
  };
}

function calculateVisibleTarget(bounds = getPlayfieldBounds()) {
  const availableThoughts = thoughts.filter(isThoughtAvailableInActiveSpace);
  const usableArea = bounds.width * bounds.height;
  const measuredThoughts = availableThoughts.filter(
    (thought) => thought.width > 0 && thought.height > 0,
  );
  const averageCardArea = measuredThoughts.length
    ? measuredThoughts.reduce(
      (total, thought) => total + (thought.width + 24) * (thought.height + 24),
      0,
    ) / measuredThoughts.length
    : 220 * 84;
  const calculatedTarget = Math.floor(
    (usableArea * TARGET_VISIBLE_DENSITY) / averageCardArea,
  );
  const limitedTarget = Math.max(
    MIN_VISIBLE_THOUGHTS,
    Math.min(MAX_VISIBLE_THOUGHTS, calculatedTarget),
  );
  const pinnedCount = availableThoughts.filter((thought) => thought.pinned).length;

  return Math.max(pinnedCount, Math.min(availableThoughts.length, limitedTarget));
}

function refreshFlowGeometry() {
  cachedFlowBounds = getPlayfieldBounds();
  cachedFlowVisibleTarget = calculateVisibleTarget(cachedFlowBounds);
  flowScene.invalidate();
}

function showThought(thought) {
  if (!isThoughtAvailableInActiveSpace(thought)) return;
  if (isSpatialSpace(activeSpaceId)) return;
  if (isCanvasSpace(activeSpaceId)) {
    mountThoughtElement(thought);
    thought.element.hidden = false;
    return;
  }
  const component = getMagnetComponent(thought);
  if (!component) return;
  const state = getVisibilityState(component);
  if (state.status !== 'visible') {
    state.status = 'visible';
    flowScene.invalidate();
  }
  getMagnetComponentMembers(component).forEach((member) => {
    mountThoughtElement(member);
    member.element.hidden = false;
  });
}

function hideThought(thought) {
  if (isCanvasSpace(activeSpaceId) || isSpatialSpace(activeSpaceId)) return;
  const component = getMagnetComponent(thought);
  if (!component) return;
  const members = getMagnetComponentMembers(component);
  if (members.some((member) => member.pinned || member === draggedThought)) return;

  const state = getVisibilityState(component);
  state.status = 'dormant';
  state.lastVisibleAt = Date.now();
  flowScene.invalidate();
  members.forEach(unmountThoughtElement);
}

function intersectsPlayfield(thought, bounds) {
  return (
    thought.x < bounds.width
    && thought.x + thought.width > 0
    && thought.y < bounds.height
    && thought.y + thought.height > 0
  );
}

function isFullyOutside(thought, bounds) {
  return (
    thought.x + thought.width < 0
    || thought.x > bounds.width
    || thought.y + thought.height < 0
    || thought.y > bounds.height
  );
}

function componentBounds(component) {
  const members = getMagnetComponentMembers(component);
  return {
    minX: Math.min(...members.map((member) => member.x)),
    minY: Math.min(...members.map((member) => member.y)),
    maxX: Math.max(...members.map((member) => member.x + member.width)),
    maxY: Math.max(...members.map((member) => member.y + member.height)),
  };
}

function shiftMagnetComponent(component, shiftX, shiftY) {
  magnetPhysics.translateComponent(component.id, shiftX, shiftY);
}

function isMagnetComponentFullyOutside(component, bounds) {
  return getMagnetComponentMembers(component).every(
    (member) => isFullyOutside(member, bounds),
  );
}

function spawnThoughtFromEdge(thought, reducedMotion = false) {
  const component = getMagnetComponent(thought);
  if (!component) return;
  const bounds = cachedFlowBounds || getPlayfieldBounds();
  const state = getVisibilityState(component);
  const members = getMagnetComponentMembers(component);

  members.forEach((member) => {
    mountThoughtElement(member);
    member.element.hidden = false;
    measureThought(member);
  });

  if (reducedMotion) {
    state.status = 'visible';
    flowScene.invalidate();
    const group = componentBounds(component);
    const groupWidth = group.maxX - group.minX;
    const groupHeight = group.maxY - group.minY;
    shiftMagnetComponent(
      component,
      randomBetween(0, Math.max(0, bounds.width - groupWidth)) - group.minX,
      randomBetween(0, Math.max(0, bounds.height - groupHeight)) - group.minY,
    );

    const angle = randomBetween(0, Math.PI * 2);
    const speed = randomBetween(14, 18);
    magnetPhysics.setComponentVelocity(
      component.id,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed,
    );

    members.forEach((member) => {
      member.rotation = 0;
      renderThought(member);
    });
    return;
  }

  state.status = 'entering';
  flowScene.invalidate();
  const edge = Math.floor(Math.random() * 4);
  const speed = randomBetween(14, 23);
  const drift = randomBetween(-8, 8);
  const group = componentBounds(component);
  const groupWidth = group.maxX - group.minX;
  const groupHeight = group.maxY - group.minY;
  let vx = 0;
  let vy = 0;

  if (edge === 0) {
    shiftMagnetComponent(
      component,
      -SPAWN_MARGIN - group.maxX,
      randomBetween(0, Math.max(0, bounds.height - groupHeight)) - group.minY,
    );
    vx = speed;
    vy = drift;
  } else if (edge === 1) {
    shiftMagnetComponent(
      component,
      bounds.width + SPAWN_MARGIN - group.minX,
      randomBetween(0, Math.max(0, bounds.height - groupHeight)) - group.minY,
    );
    vx = -speed;
    vy = drift;
  } else if (edge === 2) {
    shiftMagnetComponent(
      component,
      randomBetween(0, Math.max(0, bounds.width - groupWidth)) - group.minX,
      -SPAWN_MARGIN - group.maxY,
    );
    vx = drift;
    vy = speed;
  } else {
    shiftMagnetComponent(
      component,
      randomBetween(0, Math.max(0, bounds.width - groupWidth)) - group.minX,
      bounds.height + SPAWN_MARGIN - group.minY,
    );
    vx = drift;
    vy = -speed;
  }

  magnetPhysics.setComponentVelocity(component.id, vx, vy);
  members.forEach((member) => {
    member.rotation = randomBetween(-2.5, 2.5);
  });
  members.forEach(renderThought);
}

function spawnNextDormantThought(reducedMotion) {
  const component = magnetComponents
    .filter((item) => (
      isMagnetComponentAvailableInActiveSpace(item)
      && !isMagnetComponentPinned(item)
      && getVisibilityState(item).status === 'dormant'
    ))
    .sort((first, second) => (
      getVisibilityState(first).lastVisibleAt
      - getVisibilityState(second).lastVisibleAt
    ))[0];

  if (!component) return false;
  const thought = getMagnetComponentMembers(component)[0];
  spawnThoughtFromEdge(thought, reducedMotion);
  return true;
}

function maybeSpawnThought(timestamp, reducedMotion, scene) {
  if (scene.activeThoughtIds.size >= scene.visibleTarget) {
    nextSpawnAt = 0;
    return;
  }

  if (!nextSpawnAt) {
    nextSpawnAt = timestamp + randomBetween(RESPAWN_DELAY_MIN, RESPAWN_DELAY_MAX);
    return;
  }

  if (timestamp < nextSpawnAt) return;

  if (spawnNextDormantThought(reducedMotion)) {
    nextSpawnAt = timestamp + randomBetween(RESPAWN_DELAY_MIN, RESPAWN_DELAY_MAX);
  } else {
    nextSpawnAt = 0;
  }
}

function initializeThoughtVisibility() {
  visibilityStates.clear();

  if (isSpatialSpace(activeSpaceId)) {
    nextSpawnAt = 0;
    flowScene.invalidate();
    return;
  }

  if (isCanvasSpace(activeSpaceId)) {
    nextSpawnAt = 0;
    flowScene.invalidate();
    return;
  }

  const bounds = cachedFlowBounds || getPlayfieldBounds();
  const target = calculateVisibleTarget(bounds);
  cachedFlowBounds = bounds;
  cachedFlowVisibleTarget = target;
  const availableComponents = magnetComponents.filter(
    isMagnetComponentAvailableInActiveSpace,
  );
  const pinnedComponents = availableComponents.filter(isMagnetComponentPinned);
  const visibleComponentIds = new Set(pinnedComponents.map((component) => component.id));
  let visibleCardCount = pinnedComponents.reduce(
    (count, component) => count + component.memberIds.length,
    0,
  );

  availableComponents
    .filter((component) => !isMagnetComponentPinned(component))
    .sort((first, second) => {
      const firstCreatedAt = Math.max(
        ...getMagnetComponentMembers(first).map((thought) => validCreatedAt(thought.createdAt)),
      );
      const secondCreatedAt = Math.max(
        ...getMagnetComponentMembers(second).map((thought) => validCreatedAt(thought.createdAt)),
      );
      return secondCreatedAt - firstCreatedAt;
    })
    .some((component) => {
      if (visibleCardCount >= target) return true;
      visibleComponentIds.add(component.id);
      visibleCardCount += component.memberIds.length;
      return false;
    });

  magnetComponents.forEach((component) => {
    const visible = visibleComponentIds.has(component.id);
    visibilityStates.set(component.id, {
      status: visible ? 'visible' : 'dormant',
      lastVisibleAt: visible ? 0 : Date.now(),
    });
  });

  nextSpawnAt = 0;
  flowScene.invalidate();
}

function magnetCandidateDisabled(thought) {
  if (!magnetEditor || thought.id === magnetEditor.parentId) return false;
  if (magnetEditor.selectedChildIds.has(thought.id)) return false;
  return thought.pinned || wouldCreateMagnetCycle(magnetEditor.parentId, thought.id);
}

function renderMagnetThoughtState(thought) {
  if (!thought.element) return;
  const button = thought.element.querySelector('.magnet-button');
  if (!button) return;

  if (!getSpaceCapabilities(activeSpaceId).magnets) {
    button.hidden = true;
    thought.element.classList.remove(
      'is-magnet-parent',
      'is-magnet-child',
      'is-magnet-hybrid',
      'is-magnet-editor-parent',
      'is-magnet-disabled',
    );
    return;
  }

  button.hidden = false;

  const storedParents = getPersistedMagnetParents(thought);
  const hasParents = storedParents.length > 0;
  const hasChildren = isPersistedMagnetParent(thought);
  const isEditingParent = magnetEditor?.parentId === thought.id;
  const isHybrid = hasParents && hasChildren;
  const isParent = isEditingParent || hasChildren;
  const isSelected = magnetEditor
    ? magnetEditor.selectedChildIds.has(thought.id)
    : hasParents;
  const isChild = !isEditingParent && (
    magnetEditor
      ? isSelected || storedParents.some(
        (relation) => relation.parentId !== magnetEditor.parentId,
      )
      : hasParents
  );
  const disabled = Boolean(magnetEditor && (
    isEditingParent || magnetCandidateDisabled(thought)
  ));

  thought.element.classList.toggle('is-magnet-parent', isParent);
  thought.element.classList.toggle('is-magnet-child', isChild);
  thought.element.classList.toggle('is-magnet-hybrid', isHybrid);
  thought.element.classList.toggle('is-magnet-editor-parent', isEditingParent);
  thought.element.classList.toggle('is-magnet-disabled', disabled && !isEditingParent);
  button.classList.toggle('is-selected', isSelected);
  button.disabled = disabled;
  button.setAttribute('aria-pressed', String(isParent || isSelected));

  if (isEditingParent) button.title = 'Magnetic group parent';
  else if (disabled) button.title = 'This thought cannot join this group';
  else if (magnetEditor && isSelected) button.title = 'Remove from magnetic group';
  else if (magnetEditor) button.title = 'Add to magnetic group';
  else if (isHybrid) button.title = 'Parent and child — edit its children';
  else if (hasParents) button.title = 'Use as a parent or edit its children';
  else if (isParent) button.title = 'Edit magnetic group';
  else button.title = 'Create magnetic group';
  button.setAttribute('aria-label', button.title);
}

function renderRelationshipUi() {
  if (!getSpaceCapabilities(activeSpaceId).connections) connectionEditor = null;

  const boardSelectionState = getBoardSelectionViewState();
  const boardSelectionSession = boardSelectionState.sessionActive;
  const boardSelectionTool = boardSelectionState.toolActive;
  const canSearchConnectionTargets = canUseConnectionSearch();
  const selectedTotal = boardSelectionSession
    ? boardSelectionState.selectedCount
    : magnetEditor
      ? magnetEditor.selectedChildIds.size
      : connectionEditor?.selectedTargetIds.size || 0;
  selectionCount.textContent = `${selectedTotal} selected`;
  selectionToolbar.hidden = !boardSelectionState.showToolbar
    && !magnetEditor
    && !connectionEditor;
  selectionCancel.textContent = boardSelectionSession ? 'Clear' : 'Cancel';
  selectionCancel.hidden = boardSelectionSession && selectedTotal === 0;
  selectionCopy.hidden = !boardSelectionState.showCopy;
  const canPlaceBoardSelection = boardSelectionState.showPlace;
  selectionPlace.hidden = !canPlaceBoardSelection;
  if (!canPlaceBoardSelection) closeBoardPlacementMenu();
  connectionSearchTrigger.hidden = !canSearchConnectionTargets;
  connectionSearchTrigger.setAttribute(
    'aria-expanded',
    String(canSearchConnectionTargets && isConnectionSearchOpen()),
  );
  historyButton.setAttribute(
    'aria-label',
    canSearchConnectionTargets ? 'Search connection targets' : 'Open thought history',
  );
  historyButton.title = canSearchConnectionTargets
    ? 'Search connection targets'
    : 'Thought history';
  if (!canSearchConnectionTargets) {
    closeConnectionSearch({ restoreFocus: false });
  }
  selectionToolbar.setAttribute(
    'aria-label',
    boardSelectionSession
      ? 'Select Board cards'
      : magnetEditor
        ? 'Edit magnetic group'
        : 'Edit thought connections',
  );
  canvas.classList.toggle('is-magnet-editing', Boolean(magnetEditor));
  canvas.classList.toggle('is-connection-editing', Boolean(connectionEditor));
  spatialView?.setConnectionSelection(
    isSpatialSpace(activeSpaceId) && connectionEditor
      ? {
          sourceId: connectionEditor.sourceId,
          targetIds: [...connectionEditor.selectedTargetIds],
        }
      : null,
  );
  knowledgePickerTrigger.disabled = Boolean(
    boardSelectionTool || magnetEditor || connectionEditor,
  );
  getMountedThoughts().forEach((thought) => {
    renderMagnetThoughtState(thought);
    renderConnectionThoughtState(thought);
    thought.element.querySelector('.thought-kind-button').disabled = Boolean(
      boardSelectionTool || magnetEditor || connectionEditor,
    );
  });
}

function openMagnetEditor(parent) {
  if (!getSpaceCapabilities(activeSpaceId).magnets) {
    announce('Magnetic groups are only available in flying Spaces.');
    return;
  }
  if (connectionEditor) {
    announce('Finish creating the connection first.');
    return;
  }
  knowledgeKindPicker.close();
  if (blockEditsDuringAccountSync()) return;
  if (parent.pinned) {
    announce('Unpin this thought first.');
    return;
  }

  const children = getPersistedMagnetChildren(parent.id);
  magnetEditor = {
    parentId: parent.id,
    selectedChildIds: new Set(children.map((child) => child.id)),
    slots: new Map(children.map((child) => [
      child.id,
      getPersistedMagnetParents(child).find(
        (relation) => relation.parentId === parent.id,
      )?.slot ?? 0,
    ])),
    motion: new Map(thoughts.map((thought) => [thought.id, {
      x: thought.x,
      y: thought.y,
      vx: thought.vx,
      vy: thought.vy,
    }])),
  };

  showThought(parent);
  renderRelationshipUi();
  announce('Choose thoughts to connect, then select Done.');
}

function toggleMagnetCandidate(thought) {
  if (!magnetEditor || thought.id === magnetEditor.parentId) return;
  if (magnetCandidateDisabled(thought)) {
    announce('This thought cannot join the selected group.');
    return;
  }

  if (magnetEditor.selectedChildIds.has(thought.id)) {
    magnetEditor.selectedChildIds.delete(thought.id);
    magnetEditor.slots.delete(thought.id);
  } else {
    magnetEditor.selectedChildIds.add(thought.id);
    magnetEditor.slots.set(
      thought.id,
      firstAvailableMagnetSlot(magnetEditor.selectedChildIds, magnetEditor.slots),
    );
    showThought(thought);
  }

  rebuildMagnetComponents();
  renderRelationshipUi();
  announce(`${magnetEditor.selectedChildIds.size} thoughts selected.`);
}

function handleMagnetButton(thought) {
  if (connectionEditor) {
    announce('Finish creating the connection first.');
    return;
  }

  if (magnetEditor) {
    toggleMagnetCandidate(thought);
    return;
  }

  openMagnetEditor(thought);
}

function closeMagnetEditor({ restoreMotion = false } = {}) {
  if (!magnetEditor) return;
  const editor = magnetEditor;
  magnetEditor = null;

  if (restoreMotion) {
    thoughts.forEach((thought) => {
      const motion = editor.motion.get(thought.id);
      if (!motion) return;
      Object.assign(thought, motion);
    });
  }

  rebuildMagnetComponents();
  if (restoreMotion) thoughts.forEach(renderThought);
  renderRelationshipUi();
}

function commitMagnetEditor() {
  if (!magnetEditor) return;
  const editor = magnetEditor;
  const changedThoughts = [];

  thoughts.forEach((thought) => {
    if (thought.id === editor.parentId) return;
    const isSelected = editor.selectedChildIds.has(thought.id);
    const existingParents = getPersistedMagnetParents(thought);
    const otherParents = existingParents.filter(
      (relation) => relation.parentId !== editor.parentId,
    );
    const nextParents = isSelected
      ? [...otherParents, {
        parentId: editor.parentId,
        slot: editor.slots.get(thought.id) ?? 0,
      }]
      : otherParents;
    if (JSON.stringify(existingParents) === JSON.stringify(nextParents)) return;

    writeMagnetParents(thought, nextParents);
    changedThoughts.push(thought);
  });

  closeMagnetEditor();
  saveThoughts();
  if (isCloudMode()) {
    changedThoughts.forEach((thought) => enqueueThoughtMetaPatch(thought, ['magnet']));
  }
  announce(`${editor.selectedChildIds.size} thoughts connected.`);
}

function renderConnectionThoughtState(thought) {
  if (!thought.element) return;
  const button = thought.element.querySelector('.connection-button');
  if (!button) return;

  const { connections } = getSpaceCapabilities(activeSpaceId);
  button.hidden = !connections;
  if (!connections) {
    thought.element.classList.remove(
      'is-connection-source',
      'is-connection-selected',
    );
    button.disabled = true;
    button.setAttribute('aria-pressed', 'false');
    return;
  }

  const isSource = thought.id === connectionEditor?.sourceId;
  const isSelected = Boolean(
    connectionEditor?.selectedTargetIds.has(thought.id),
  );
  thought.element.classList.toggle('is-connection-source', isSource);
  thought.element.classList.toggle('is-connection-selected', isSelected);
  button.disabled = Boolean(magnetEditor);

  let title = 'Edit connections';
  if (isSource) title = 'Cancel connection editing';
  else if (connectionEditor && isSelected) title = 'Remove connection';
  else if (connectionEditor) title = 'Add connection';

  renderConnectionActionButton(button, {
    state: getConnectionActionState({
      editing: Boolean(connectionEditor),
      source: isSource,
      selected: isSelected,
    }),
    title,
  });
}

function canUseConnectionSearch() {
  return Boolean(
    connectionEditor
    && getSpaceCapabilities(activeSpaceId).connections
  );
}

function renderConnectionUi() {
  renderRelationshipUi();
  if (isCanvasSpace(activeSpaceId)) rebuildConnectionLayer();
}

function rebuildConnectionLayer() {
  scheduleCanvasMinimapRender();
  if (isSpatialSpace(activeSpaceId)) {
    activeRenderableConnections = [];
    connectionRenderer.setConnections([]);
    magnetPhysics.syncConnections([]);
    connectionRenderer.update();
    refreshSpatialGraph();
    return;
  }

  if (!getSpaceCapabilities(activeSpaceId).connections) {
    activeRenderableConnections = [];
    connectionRenderer.setConnections([]);
    magnetPhysics.syncConnections([]);
    connectionRenderer.update();
    return;
  }

  const mountedThoughtIds = new Set(
    getMountedThoughts().map((thought) => thought.id),
  );
  const persistedConnections = flattenConnections(thoughts);
  activeRenderableConnections = persistedConnections.filter((connection) => (
    mountedThoughtIds.has(connection.sourceId)
    && mountedThoughtIds.has(connection.targetId)
  ));
  const connections = buildRenderableConnections(
    persistedConnections,
    connectionEditor,
  ).filter((connection) => (
    mountedThoughtIds.has(connection.sourceId)
    && mountedThoughtIds.has(connection.targetId)
  ));
  connectionRenderer.setConnections(connections);
  magnetPhysics.syncConnections([]);
  connectionRenderer.update();
}

function openConnectionEditor(source) {
  if (!getSpaceCapabilities(activeSpaceId).connections) return;
  if (magnetEditor) {
    announce('Finish editing the magnetic group first.');
    return;
  }
  if (blockEditsDuringAccountSync()) return;

  knowledgeKindPicker.close();
  boardConnectionsPopover.close();
  connectionEditor = {
    sourceId: source.id,
    selectedTargetIds: new Set(
      getOutgoingConnections(source)
        .map((connection) => connection.targetId),
    ),
  };
  showThought(source);
  renderConnectionUi();
  renderThoughtInspector();
  announce('Choose connected thoughts, then select Done.');
}

function isConnectionSearchOpen() {
  return connectionSearchPanel.hidden === false;
}

function getConnectionSearchMatches() {
  if (!connectionEditor) return [];

  if (auth) {
    return connectionSearchThoughtIds
      .map(getThoughtById)
      .filter(Boolean)
      .filter((thought) => thought.id !== connectionEditor.sourceId);
  }

  return findConnectionSearchResults(thoughts, {
    sourceId: connectionEditor.sourceId,
    query: connectionSearchInput.value,
  });
}

function renderConnectionSearchLoadMore() {
  if (!connectionSearchLoadMore) return;

  const hasLoadedResults = connectionSearchThoughtIds.length > 0;
  connectionSearchLoadMore.hidden = (
    !auth
    || !connectionEditor
    || (connectionSearchLoading && !hasLoadedResults)
    || (!connectionSearchHasMore && !connectionSearchLoading)
  );
  connectionSearchLoadMore.disabled = connectionSearchLoading;
  connectionSearchLoadMore.textContent = connectionSearchLoading ? 'Loading…' : 'Load more';
}

async function loadConnectionSearchPage({ reset = false } = {}) {
  if (!auth) {
    renderConnectionSearchResults();
    return true;
  }

  if (!connectionEditor) return false;
  if (connectionSearchLoading && !reset) return false;

  const requestId = ++connectionSearchRequestId;
  connectionSearchLoading = true;
  renderConnectionSearchResults();

  try {
    const page = await requestThoughtListPage({
      limit: CONNECTION_SEARCH_PAGE_SIZE,
      cursor: reset ? null : connectionSearchNextCursor,
      query: connectionSearchInput.value,
    });

    if (requestId !== connectionSearchRequestId || !connectionEditor) return false;

    const merged = mergeServerThoughts(page.results)
      .filter((thought) => thought.id !== connectionEditor.sourceId);
    if (reset) connectionSearchThoughtIds = [];

    const knownIds = new Set(connectionSearchThoughtIds);
    merged.forEach((thought) => {
      if (!knownIds.has(thought.id)) {
        connectionSearchThoughtIds.push(thought.id);
        knownIds.add(thought.id);
      }
    });

    connectionSearchNextCursor = page.nextCursor;
    connectionSearchHasMore = page.hasMore;
    renderConnectionSearchResults();
    return true;
  } catch (error) {
    if (requestId === connectionSearchRequestId) {
      announce(`Could not search thoughts: ${error.message}`);
    }
    return false;
  } finally {
    if (requestId === connectionSearchRequestId) {
      connectionSearchLoading = false;
      renderConnectionSearchLoadMore();
      renderConnectionSearchResults();
    }
  }
}

function scheduleConnectionSearch() {
  window.clearTimeout(connectionSearchTimer);
  connectionSearchTimer = window.setTimeout(() => {
    void loadConnectionSearchPage({ reset: true });
  }, PANEL_SEARCH_DEBOUNCE_MS);
}

function closeConnectionSearch({ restoreFocus = true } = {}) {
  if (!isConnectionSearchOpen()) return;

  connectionSearchPanel.hidden = true;
  connectionSearchTrigger.setAttribute('aria-expanded', 'false');
  if (restoreFocus && connectionSearchTrigger.isConnected) {
    connectionSearchTrigger.focus({ preventScroll: true });
  }
}

function renderPanelSkeletonRows(container, {
  variant = 'history',
  rows = 5,
} = {}) {
  const skeleton = document.createElement('div');
  skeleton.className = `panel-skeleton panel-skeleton--${variant}`;
  skeleton.setAttribute('aria-hidden', 'true');

  for (let index = 0; index < rows; index += 1) {
    const row = document.createElement('div');
    const icon = document.createElement('span');
    const content = document.createElement('span');
    const title = document.createElement('span');
    const detail = document.createElement('span');

    row.className = 'panel-skeleton-row';
    icon.className = 'panel-skeleton-block panel-skeleton-icon';
    content.className = 'panel-skeleton-content';
    title.className = 'panel-skeleton-block panel-skeleton-title';
    detail.className = 'panel-skeleton-block panel-skeleton-detail';

    content.append(title, detail);
    row.append(icon, content);

    if (variant === 'connection-search') {
      const action = document.createElement('span');
      action.className = 'panel-skeleton-block panel-skeleton-action';
      row.append(action);
    }

    skeleton.append(row);
  }

  container.append(skeleton);
}

function canLocateConnectionSearchThought(thought) {
  if (isSpatialSpace(activeSpaceId)) return true;

  return (
    isCanvasSpace(activeSpaceId)
    && hasCanvasPlacement(thought, activeSpaceId)
  );
}

function locateConnectionSearchThought(thought) {
  if (isSpatialSpace(activeSpaceId)) {
    void navigateToSpatialThought(thought.id, { focus: true, remember: false });
    return;
  }

  if (
    isCanvasSpace(activeSpaceId)
    && hasCanvasPlacement(thought, activeSpaceId)
  ) {
    focusCanvasThought(thought, 'Thought shown on Board.');
  }
}

function renderConnectionSearchResults() {
  const matches = getConnectionSearchMatches();
  const isInitialLoading = auth && connectionSearchLoading && !matches.length;

  connectionSearchResults.replaceChildren();
  connectionSearchResults.setAttribute('aria-busy', String(Boolean(auth && connectionSearchLoading)));

  if (isInitialLoading) {
    renderPanelSkeletonRows(connectionSearchResults, {
      variant: 'connection-search',
      rows: 5,
    });
    renderConnectionSearchLoadMore();
    return;
  }

  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'connection-search-empty';
    empty.textContent = 'No matching thoughts.';
    connectionSearchResults.append(empty);
    renderConnectionSearchLoadMore();
    return;
  }

  connectionSearchActiveIndex = Math.min(
    Math.max(0, connectionSearchActiveIndex),
    matches.length - 1,
  );

  matches.forEach((thought, index) => {
    const presentation = getThoughtPresentation(thought);
    const row = document.createElement('div');
    const selectButton = document.createElement('button');
    const kindIcon = document.createElement('span');
    const text = document.createElement('span');
    const state = document.createElement('span');
    const selected = connectionEditor?.selectedTargetIds.has(thought.id) === true;

    row.className = 'connection-search-result';
    row.classList.toggle('is-active', index === connectionSearchActiveIndex);
    row.classList.toggle('is-selected', selected);

    selectButton.type = 'button';
    selectButton.className = 'connection-search-select';
    selectButton.setAttribute('aria-pressed', String(selected));
    selectButton.setAttribute(
      'aria-label',
      `${selected ? 'Remove' : 'Add'} connection to ${presentation.primaryText}`,
    );
    selectButton.addEventListener('click', () => {
      connectionSearchActiveIndex = index;
      toggleConnectionCandidate(thought);
      renderConnectionSearchResults();
    });

    kindIcon.className = 'connection-search-kind-icon';
    renderKnowledgeKindTrigger(kindIcon, getThoughtKnowledgeKind(thought), {
      resolved: isThoughtResolved(thought),
    });
    text.className = 'connection-search-text';
    text.textContent = presentation.primaryText;
    state.className = 'connection-search-state';
    state.textContent = selected ? 'Selected' : '';
    selectButton.append(kindIcon, text, state);

    row.append(selectButton);
    if (canLocateConnectionSearchThought(thought)) {
      const locateButton = document.createElement('button');
      locateButton.type = 'button';
      locateButton.className = 'connection-search-locate';
      locateButton.textContent = 'Locate';
      locateButton.setAttribute(
        'aria-label',
        isCanvasSpace(activeSpaceId)
          ? `Locate ${presentation.primaryText} on Board`
          : `Locate ${presentation.primaryText} in Spatial`,
      );
      locateButton.addEventListener('click', () => {
        locateConnectionSearchThought(thought);
      });
      row.append(locateButton);
    }
    connectionSearchResults.append(row);
  });
  renderConnectionSearchLoadMore();
}

function toggleActiveConnectionSearchMatch() {
  const thought = getConnectionSearchMatches()[connectionSearchActiveIndex];
  if (!thought) return;

  toggleConnectionCandidate(thought);
  renderConnectionSearchResults();
}

function openConnectionSearch() {
  if (!canUseConnectionSearch()) return;

  connectionSearchActiveIndex = 0;
  connectionSearchInput.value = '';
  connectionSearchThoughtIds = [];
  connectionSearchNextCursor = null;
  connectionSearchHasMore = false;
  connectionSearchPanel.hidden = false;
  connectionSearchTrigger.setAttribute('aria-expanded', 'true');
  renderConnectionSearchResults();
  updateManualRefreshControls();
  connectionSearchInput.focus({ preventScroll: true });
  if (auth) void loadConnectionSearchPage({ reset: true });
}

function closeConnectionEditor() {
  if (!connectionEditor) return;
  closeConnectionSearch({ restoreFocus: false });
  window.clearTimeout(connectionSearchTimer);
  connectionSearchThoughtIds = [];
  connectionSearchNextCursor = null;
  connectionSearchHasMore = false;
  connectionSearchLoading = false;
  connectionSearchRequestId += 1;
  connectionEditor = null;
  renderConnectionUi();
  renderThoughtInspector();
}

function toggleConnectionCandidate(thought) {
  if (!connectionEditor || thought.id === connectionEditor.sourceId) return;

  const selected = connectionEditor.selectedTargetIds;
  if (selected.has(thought.id)) {
    selected.delete(thought.id);
  } else {
    if (selected.size >= MAX_CONNECTIONS_PER_THOUGHT) {
      announce(`You can create up to ${MAX_CONNECTIONS_PER_THOUGHT} connections.`);
      return;
    }

    selected.add(thought.id);
  }

  renderConnectionUi();
  announce(`${selected.size} thoughts selected.`);
}

function handleConnectionButton(thought) {
  if (!connectionEditor) {
    openConnectionEditor(thought);
    return;
  }

  if (connectionEditor.sourceId === thought.id) {
    closeConnectionEditor();
    announce('Connection changes cancelled.');
    return;
  }

  toggleConnectionCandidate(thought);
}

function persistConnectionChanges(changedThoughts) {
  if (!changedThoughts.length) return;

  rebuildConnectionLayer();
  renderBoardExpansionControls();
  refreshBoardConnectionsPopover();
  saveThoughts();
  if (isCloudMode()) {
    changedThoughts.forEach((thought) => {
      enqueueThoughtMetaPatch(thought, ['connections']);
    });
  }
}

function commitConnectionEditor() {
  if (!connectionEditor) return;
  if (!getSpaceCapabilities(activeSpaceId).connections) {
    closeConnectionEditor();
    return;
  }

  const editor = connectionEditor;
  const source = getThoughtById(editor.sourceId);
  if (!source) {
    closeConnectionEditor();
    return;
  }

  const result = reconcileConnections(source, editor.selectedTargetIds);
  closeConnectionEditor();

  persistConnectionChanges(result.changed ? [source] : []);

  announce(`${result.count} thoughts connected.`);
}

function createThoughtRecord(
  text,
  restoredThought = {},
  layoutBounds = canvas.getBoundingClientRect(),
) {
  return {
    id: restoredThought.id || crypto.randomUUID(),
    text,
    color: restoredThought.color || 'purple',
    x: Number.isFinite(restoredThought.x)
      ? restoredThought.x
      : Math.max(20, layoutBounds.width / 2 - 100 + randomBetween(-40, 40)),
    y: Number.isFinite(restoredThought.y)
      ? restoredThought.y
      : Math.max(40, layoutBounds.height * 0.56 + randomBetween(-40, 40)),
    vx: Number.isFinite(restoredThought.vx) ? restoredThought.vx : randomVelocity(),
    vy: Number.isFinite(restoredThought.vy) ? restoredThought.vy : randomVelocity(),
    rotation: Number.isFinite(restoredThought.rotation)
      ? restoredThought.rotation
      : randomBetween(-2.5, 2.5),
    pinned: Boolean(restoredThought.pinned),
    revision: Number.isInteger(restoredThought.revision) && restoredThought.revision >= 0
      ? restoredThought.revision
      : 0,
    meta: restoredThought.meta && typeof restoredThought.meta === 'object'
      ? cloneMeta(restoredThought.meta)
      : {},
    createdAt: restoredThought.createdAt || Date.now(),
    element: null,
    width: 0,
    height: 0,
  };
}

function mountThoughtElement(
  thought,
  { deferReveal = false } = {},
) {
  if (thought.element) {
    mountedThoughtsById.set(thought.id, thought);
    return thought.element;
  }

  const fragment = template.content.cloneNode(true);
  const element = fragment.querySelector('.thought-card');
  const textElement = fragment.querySelector('.thought-text');
  const kindButton = fragment.querySelector('.thought-kind-button');
  const anchorButton = fragment.querySelector('.anchor-button');
  const pinButton = fragment.querySelector('.pin-button');
  const magnetButton = fragment.querySelector('.magnet-button');
  const connectionButton = fragment.querySelector('.connection-button');
  const boardExpandButton = fragment.querySelector('.board-expand-button');
  const deleteButton = fragment.querySelector('.delete-button');

  thought.element = element;
  element.dataset.thoughtId = thought.id;
  mountedThoughtsById.set(thought.id, thought);

  textElement.textContent = getThoughtCardPreviewText(thought.text);
  if (deferReveal) {
    element.style.visibility = 'hidden';
  }
  canvasWorld.append(element);
  element.classList.toggle('is-canvas-card', isCanvasSpace(activeSpaceId));
  measureThought(thought);
  if (isCanvasSpace(activeSpaceId)) applyCanvasPlacement(thought);
  else if (isFlowSpace(activeSpaceId) && thought.pinned) applyPinnedLayout(thought);
  if (isFlowSpace(activeSpaceId)) constrainThought(thought);
  renderThought(thought);

  pinButton.addEventListener('click', () => togglePinned(thought));
  anchorButton.addEventListener('click', () => toggleThoughtAnchor(thought));
  kindButton.addEventListener('click', () => openThoughtKnowledgeKindPicker(thought));
  kindButton.addEventListener('keydown', (event) => {
    handleKnowledgeKindTriggerKeyDown(
      event,
      () => openThoughtKnowledgeKindPicker(thought),
    );
  });
  textElement.title = 'Click again to edit · Drag the card to move it';
  magnetButton.addEventListener('click', () => handleMagnetButton(thought));
  connectionButton.addEventListener('click', () => handleConnectionButton(thought));
  boardExpandButton.setAttribute('aria-haspopup', 'dialog');
  boardExpandButton.setAttribute('aria-expanded', 'false');
  boardExpandButton.setAttribute('aria-controls', 'board-connections-popover');
  boardExpandButton.addEventListener('click', (event) => {
    event.stopPropagation();
    const items = getMissingBoardConnectionItems(thought.id);
    if (!items.length) return;
    boardConnectionsPopover.open({
      sourceId: thought.id,
      trigger: boardExpandButton,
      items,
    });
  });
  deleteButton.addEventListener('click', (event) => {
    if (isCanvasSpace(activeSpaceId)) {
      const removed = removeThoughtFromBoard(thought);
      if (removed && event.detail === 0) boardActionUndo.focus({ preventScroll: true });
    } else {
      openThoughtDeleteConfirmation(thought);
    }
  });
  element.addEventListener('pointerdown', (event) => beginDrag(event, thought));
  element.addEventListener('keydown', (event) => {
    if (event.target !== element) return;
    if (
      usesBoardSelectionTool()
      && (event.key === 'Enter' || event.key === ' ')
    ) {
      event.preventDefault();
      toggleBoardThoughtSelection(thought);
      return;
    }
    if (event.key !== 'Enter' && event.key !== 'F2') return;

    event.preventDefault();
    startThoughtTextEditing(thought);
  });
  element.addEventListener('focus', () => {
    if (!usesBoardSelectionTool()) selectThought(thought);
  });
  let pointerOver = false;
  let focusWithin = false;
  const updateFlowHover = () => {
    if (!isFlowSpace(activeSpaceId)) return;
    const component = getMagnetComponent(thought);
    flowScene.setHovered(component?.id, pointerOver || focusWithin);
  };
  element.addEventListener('pointerenter', () => {
    pointerOver = true;
    element.classList.add('is-hovered');
    updateFlowHover();
  });
  element.addEventListener('pointerleave', () => {
    pointerOver = false;
    element.classList.remove('is-hovered');
    updateFlowHover();
  });
  element.addEventListener('focusin', () => {
    focusWithin = true;
    updateFlowHover();
  });
  element.addEventListener('focusout', (event) => {
    focusWithin = event.relatedTarget instanceof Node
      && element.contains(event.relatedTarget);
    updateFlowHover();
  });
  return element;
}

function unmountThoughtElement(thought) {
  mountedThoughtsById.delete(thought.id);
  if (!thought.element) return;
  thought.element.remove();
  thought.element = null;
  thought.width = 0;
  thought.height = 0;
}

function replaceThoughts(nextThoughts, { persist = true } = {}) {
  const finishDiagnostics = pageLoadDiagnostics.begin('thoughts:replace', {
    previousThoughtCount: thoughts.length,
    nextThoughtCount: nextThoughts.length,
    storageScope: auth ? 'account' : 'guest',
  });
  try {
    thoughtEditor.discard({ restoreFocus: false });
    selectedThoughtId = null;
    composerRelationTargetId = null;
    renderComposerRelation();
    knowledgeKindPicker.close();
    magnetEditor = null;
    connectionEditor = null;
    boardSelection = null;
    boardSelectionDrag = null;
    boardSelectionGesture = null;
    boardSelectionMarqueeElement.hidden = true;
    selectionToolbar.hidden = true;
    canvas.classList.remove('is-magnet-editing');
    canvas.classList.remove('is-connection-editing');
    canvas.classList.remove('is-board-selecting');
    stopDrag();
    thoughts.forEach(unmountThoughtElement);
    const layoutBounds = canvas.getBoundingClientRect();
    thoughts = nextThoughts.map((thought) => (
      createThoughtRecord(thought.text, thought, layoutBounds)
    ));
    rebuildThoughtIndex();
    repairMagnetRelations();
    rebuildMagnetComponents({ preserveVisibility: false });
    initializeThoughtVisibility();
    syncMountedThoughtElements();
    getMountedThoughts().forEach(renderThought);
    renderRelationshipUi();
    rebuildConnectionLayer();
    updateUi();
    if (persist) saveThoughts();
    finishDiagnostics('complete', { thoughtCount: thoughts.length });
  } catch (error) {
    finishDiagnostics('failed', pageLoadErrorDetails(error));
    throw error;
  }
}

function measureThought(thought) {
  if (!thought.element) return;
  thought.width = thought.element.offsetWidth;
  thought.height = thought.element.offsetHeight;
}

function apiThoughtToClientThought(record, layout = {}) {
  return {
    id: record.id,
    text: record.text,
    color: record.color,
    pinned: record.is_pinned,
    meta: record.meta || {},
    revision: Number.isInteger(record.revision) ? record.revision : 0,
    x: layout.x,
    y: layout.y,
    vx: layout.vx,
    vy: layout.vy,
    rotation: layout.rotation,
    createdAt: Date.parse(record.created_at) || Date.now(),
  };
}

function applyOutboxOperations(source, operations) {
  const merged = new Map(source.map((thought) => [thought.id, thought]));

  operations.forEach((operation) => {
    if (operation.type === 'delete') {
      merged.delete(operation.thoughtId);
      return;
    }

    const existing = merged.get(operation.thoughtId);
    if (operation.type === 'create') {
      merged.set(operation.thoughtId, apiThoughtToClientThought(
        {
          ...operation.payload,
          id: operation.thoughtId,
          revision: existing?.revision || 0,
        },
        existing,
      ));
      return;
    }

    if (operation.type === 'patch' && existing) {
      merged.set(operation.thoughtId, applyThoughtPatch(existing, operation.patch));
    }
  });

  return [...merged.values()];
}

function enqueueThoughtCreate(thought) {
  if (!isCloudMode()) return;

  const accountId = auth.id;
  const operations = loadOutbox(accountId).filter(
    (operation) => operation.thoughtId !== thought.id,
  );

  operations.push({
    operationId: crypto.randomUUID(),
    thoughtId: thought.id,
    type: 'create',
    status: 'pending',
    payload: serializeThoughtsForSync([thought])[0],
  });
  saveOutbox(accountId, operations);
  void flushOutbox();
}

function enqueueThoughtPatch(thought, patch) {
  if (!isCloudMode()) return;
  if (thought.revision === 0) {
    enqueueThoughtCreate(thought);
    return;
  }

  const accountId = auth.id;
  const operations = loadOutbox(accountId);
  const existing = operations.find((operation) => (
    operation.thoughtId === thought.id
    && operation.type === 'patch'
    && operation.status === 'pending'
    && operation.operationId !== activeOutboxOperation?.operationId
  ));

  if (existing) {
    existing.patch = mergeThoughtPatches(existing.patch, patch);
  } else {
    operations.push({
      operationId: crypto.randomUUID(),
      thoughtId: thought.id,
      type: 'patch',
      status: 'pending',
      baseRevision: thought.revision,
      patch,
    });
  }

  saveOutbox(accountId, operations);
  void flushOutbox();
}

function enqueueThoughtMetaPatch(thought, keys) {
  enqueueThoughtPatch(thought, {
    meta_patch: metaPatchFromThought(thought, keys),
  });
}

function enqueueThoughtDelete(thought) {
  if (!isCloudMode()) return;

  const accountId = auth.id;
  const operations = loadOutbox(accountId).filter(
    (operation) => operation.thoughtId !== thought.id,
  );

  const createIsInFlight = (
    activeOutboxOperation?.thoughtId === thought.id
    && activeOutboxOperation.type === 'create'
  );
  if (thought.revision === 0 && !createIsInFlight) {
    saveOutbox(accountId, operations);
    return;
  }

  operations.push({
    operationId: crypto.randomUUID(),
    thoughtId: thought.id,
    type: 'delete',
    status: 'pending',
    baseRevision: thought.revision,
  });
  saveOutbox(accountId, operations);
  void flushOutbox();
}

class ApiError extends Error {
  constructor(status, payload) {
    super(apiErrorMessage(payload));
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

async function refreshAccessToken() {
  if (!refreshToken) throw new Error('Authentication required.');
  if (refreshInFlight) return refreshInFlight;

  const tokenToRefresh = refreshToken;
  refreshInFlight = (async () => {
    const response = await fetch(`${API_URL}/auth/token/refresh/`, {
      method: 'POST',
      headers: buildBearerHeaders({ hasBody: true }),
      body: JSON.stringify({ refresh: tokenToRefresh }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) throw new ApiError(response.status, payload);

    const refreshed = parseRefreshResponse(payload);
    if (!refreshed) throw new Error('The server returned an invalid token refresh.');

    accessToken = refreshed.accessToken;
    if (refreshed.refreshToken) storeRefreshToken(refreshed.refreshToken);
    return accessToken;
  })();

  try {
    return await refreshInFlight;
  } finally {
    refreshInFlight = null;
  }
}

async function requestApi(path, {
  method = 'GET', body, authSnapshot = auth,
} = {}) {
  const performRequest = () => fetch(`${API_URL}${path}`, {
    method,
    headers: buildBearerHeaders({
      accessToken: authSnapshot ? accessToken : null,
      hasBody: body !== undefined,
    }),
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let response = await performRequest();
  const isCurrentAccountRequest = (
    authSnapshot?.id && authSnapshot.id === auth?.id
  );
  if (response.status === 401 && isCurrentAccountRequest) {
    try {
      await refreshAccessToken();
      response = await performRequest();
    } catch {
      clearAuthenticatedState('Your session ended. Please sign in again.');
      throw new ApiError(401, { detail: 'Authentication required.' });
    }
  }

  const payload = await response.json().catch(() => null);
  if (response.status === 401 && isCurrentAccountRequest) {
    clearAuthenticatedState('Your session ended. Please sign in again.');
  }
  if (!response.ok) throw new ApiError(response.status, payload);
  return payload;
}

async function loadBoardGeometry() {
  const finishDiagnostics = pageLoadDiagnostics.begin('board-geometry:request', {
    blocking: false,
  });
  try {
    boardGeometry = applyBoardGeometryCss(
      normalizeBoardGeometry(await requestApi('/board-spec/', { authSnapshot: null })),
    );
    finishDiagnostics('complete', { version: boardGeometry.version });
  } catch (error) {
    finishDiagnostics('failed', pageLoadErrorDetails(error));
    // The CSS fallback uses the same version 1 geometry while the API is down.
    return;
  }

  if (!applicationReady || !isCanvasSpace(activeSpaceId)) return;

  getActiveThoughts().forEach((thought) => {
    renderThought(thought);
    measureThought(thought);
    applyCanvasPlacement(thought);
    renderThought(thought);
  });
  rebuildConnectionLayer();
}

function lastSpaceStorageKey() {
  return `${LAST_SPACE_STORAGE_PREFIX}${auth?.id || 'guest'}`;
}

function loadLastSpaceId() {
  return localStorage.getItem(lastSpaceStorageKey());
}

function saveLastSpaceId(spaceId) {
  localStorage.setItem(lastSpaceStorageKey(), spaceId);
}

function applyBoardRecords(records) {
  const previousSpaceId = activeSpaceId;
  const wasBoardActive = isCanvasSpace(previousSpaceId);
  boards = Array.isArray(records) ? records : [];
  const validBoardIds = new Set(boards.map(({ id }) => id));
  if (recentBoardAccountId !== (auth?.id || null)) {
    recentBoardAccountId = auth?.id || null;
    recentBoardIds = loadRecentBoardIds(localStorage, recentBoardAccountId, validBoardIds);
  } else {
    recentBoardIds = normalizeRecentBoardIds(recentBoardIds, validBoardIds);
  }
  if (editingBoardId && !boards.some((board) => board.id === editingBoardId)) {
    editingBoardId = null;
  }
  setBoardSpaces(boards);

  if (!isSpaceId(activeSpaceId)) {
    const fallbackSpaceId = resolveSpaceId({
      requestedSpaceId: null,
      rememberedSpaceId: loadLastSpaceId(),
      isValid: isSpaceId,
      fallbackSpaceId: wasBoardActive
        ? getBoardSpaces()[0]?.id || DEFAULT_SPACE_ID
        : DEFAULT_SPACE_ID,
    });
    navigateToSpace(fallbackSpaceId, { historyMode: 'replace' });
    return;
  }

  if (viewMode === 'spaces') renderSpacesOverview();
  if (isSpatialSpace(activeSpaceId)) refreshSpatialGraph();
  updateUi();
  boardSwitcher?.render();
}

function applyWorkspaceRecords(records) {
  workspaces = normalizeWorkspaceRecords(records);
  if (!isWorkspaceFilterAvailable(activeWorkspaceFilter, workspaces)) {
    activeWorkspaceFilter = WorkspaceFilter.UNSORTED;
  }
  if (viewMode === 'spaces') renderSpacesOverview();
  renderAppChrome();
  boardSwitcher?.render();
}

async function loadBoardCatalog() {
  if (!auth) {
    applyWorkspaceRecords([]);
    applyBoardRecords([]);
    pageLoadDiagnostics.mark('board-catalog:load:skipped', { reason: 'guest' });
    return false;
  }

  const finishDiagnostics = pageLoadDiagnostics.begin('board-catalog:load');
  try {
    const [workspaceRecords, boardRecords] = await Promise.all([
      requestApi('/workspaces/'),
      requestApi('/boards/'),
    ]);
    applyWorkspaceRecords(workspaceRecords);
    applyBoardRecords(boardRecords);
    finishDiagnostics('complete', {
      workspaceCount: Array.isArray(workspaceRecords) ? workspaceRecords.length : 0,
      boardCount: Array.isArray(boardRecords) ? boardRecords.length : 0,
    });
    return true;
  } catch (error) {
    applyWorkspaceRecords([]);
    applyBoardRecords([]);
    finishDiagnostics('failed', pageLoadErrorDetails(error));
    announce(`Could not load Board catalog: ${error.message}`);
    return false;
  }
}

function nextBoardTitle() {
  const highestNumber = boards.reduce((highest, board) => {
    const match = /^Board (\d+)$/.exec(board.title);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, boards.length);
  return `Board ${highestNumber + 1}`;
}

function workspaceIdForBoardCreation() {
  return (
    activeWorkspaceFilter === WorkspaceFilter.ALL
    || activeWorkspaceFilter === WorkspaceFilter.UNSORTED
  ) ? null : activeWorkspaceFilter;
}

function createBoardRecord(title, workspaceId = null) {
  const legacyRanks = createLegacyBoardRankMap(boards);
  const rank = nextBoardRank(boards, workspaceId, legacyRanks);
  return requestApi('/boards/', {
    method: 'POST',
    body: {
      title,
      workspace_id: workspaceId,
      meta: withBoardCatalogRank({}, rank),
    },
  });
}

async function createBoard({ workspaceId = workspaceIdForBoardCreation() } = {}) {
  if (!auth) {
    announce('Sign in to create more Boards.');
    return;
  }
  if (blockEditsDuringAccountSync()) return;
  if (catalogMutationInFlight) return;

  try {
    const board = await createBoardRecord(nextBoardTitle(), workspaceId);
    applyBoardRecords([...boards, board]);
    navigateToSpace(board.id);
    announce(`${board.title} created.`);
  } catch (error) {
    announce(`Could not create Board: ${error.message}`);
  }
}

async function createWorkspace(rawName) {
  const name = rawName.trim();
  if (!name || catalogMutationInFlight || !auth) return;

  catalogMutationInFlight = true;
  renderSpacesOverview();
  try {
    const workspace = await requestApi('/workspaces/', {
      method: 'POST',
      body: { name },
    });
    applyWorkspaceRecords([...workspaces, workspace]);
    activeWorkspaceFilter = workspace.id;
    workspaceCreatorOpen = false;
    renderSpacesOverview();
    announce(`${workspace.name} created.`);
  } catch (error) {
    announce(`Could not create Workspace: ${error.message}`);
  } finally {
    catalogMutationInFlight = false;
    if (viewMode === 'spaces') renderSpacesOverview();
  }
}

async function moveBoardToWorkspace(boardId, workspaceId) {
  if (!auth || catalogMutationInFlight || boardRenameInFlight) return;

  const boardToMove = boards.find((board) => board.id === boardId);
  if (!boardToMove) return;

  const legacyRanks = createLegacyBoardRankMap(boards);
  const rank = nextBoardRank(boards, workspaceId, legacyRanks, {
    excludeBoardId: boardId,
  });
  const meta = withBoardCatalogRank(boardToMove.meta, rank);

  catalogMutationInFlight = true;
  closeBoardActionsMenus();
  try {
    const updatedBoard = await requestApi(`/boards/${boardId}/`, {
      method: 'PATCH',
      body: { workspace_id: workspaceId, meta },
    });
    applyBoardRecords(boards.map((board) => (
      board.id === boardId ? updatedBoard : board
    )));
    const destination = workspaceId
      ? workspaces.find(({ id }) => id === workspaceId)?.name || 'Workspace'
      : 'Unsorted';
    announce(`${updatedBoard.title} moved to ${destination}.`);
  } catch (error) {
    announce(`Could not move Board: ${error.message}`);
  } finally {
    catalogMutationInFlight = false;
    if (viewMode === 'spaces') renderSpacesOverview();
  }
}

async function reorderBoard({ boardId, previousId, nextId }) {
  if (
    !auth
    || catalogMutationInFlight
    || boardRenameInFlight
    || activeWorkspaceFilter === WorkspaceFilter.ALL
  ) return;

  const board = boards.find((candidate) => candidate.id === boardId);
  if (!board) return;

  const legacyRanks = createLegacyBoardRankMap(boards);
  const previousBoard = previousId
    ? boards.find((candidate) => candidate.id === previousId)
    : null;
  const nextBoard = nextId
    ? boards.find((candidate) => candidate.id === nextId)
    : null;
  const previousRank = previousBoard
    ? effectiveBoardRank(previousBoard, legacyRanks)
    : null;
  const nextRank = nextBoard
    ? effectiveBoardRank(nextBoard, legacyRanks)
    : null;
  const rank = rankBetween(previousRank, nextRank);

  if (rank === null) {
    announce('This Board order is too dense to update safely. Refresh and try again.');
    return;
  }

  const previousBoards = boards;
  const meta = withBoardCatalogRank(board.meta, rank);
  catalogMutationInFlight = true;
  applyBoardRecords(boards.map((candidate) => (
    candidate.id === boardId ? { ...candidate, meta } : candidate
  )));

  try {
    const updatedBoard = await requestApi(`/boards/${boardId}/`, {
      method: 'PATCH',
      body: { meta },
    });
    applyBoardRecords(boards.map((candidate) => (
      candidate.id === boardId ? updatedBoard : candidate
    )));
    announce(`${updatedBoard.title} moved.`);
  } catch (error) {
    applyBoardRecords(previousBoards);
    announce(`Could not reorder Board: ${error.message}`);
  } finally {
    catalogMutationInFlight = false;
    if (viewMode === 'spaces') renderSpacesOverview();
  }
}

async function toggleBoardFavorite(boardId) {
  if (
    !auth
    || catalogMutationInFlight
    || boardRenameInFlight
    || editingBoardId
    || boardDeleteInFlight
  ) return;
  const board = boards.find(({ id }) => id === boardId);
  if (!board) return;

  const accountId = auth.id;
  const previousBoards = boards;
  const favorite = !isBoardFavorite(board);
  const meta = withBoardFavorite(board.meta, favorite);
  const restoreCatalogFocus = viewMode === 'spaces'
    && document.activeElement?.dataset?.favoriteBoardId === boardId;
  catalogMutationInFlight = true;
  applyBoardRecords(boards.map((candidate) => (
    candidate.id === boardId ? { ...candidate, meta } : candidate
  )));

  try {
    const updatedBoard = await requestApi(`/boards/${boardId}/`, {
      method: 'PATCH',
      body: { meta },
    });
    if (auth?.id !== accountId) return;
    applyBoardRecords(boards.map((candidate) => (
      candidate.id === boardId ? updatedBoard : candidate
    )));
    announce(`${updatedBoard.title} ${favorite ? 'pinned' : 'unpinned'}.`);
  } catch (error) {
    if (auth?.id !== accountId) return;
    applyBoardRecords(previousBoards);
    announce(`Could not update pinned Boards: ${error.message}`);
  } finally {
    catalogMutationInFlight = false;
    if (viewMode === 'spaces') {
      renderSpacesOverview();
      if (restoreCatalogFocus) {
        ([...spacesGrid.querySelectorAll('[data-favorite-board-id]')]
          .find(({ dataset }) => dataset.favoriteBoardId === boardId)
          || spacesGrid.querySelector('.spaces-board-filter-option[aria-pressed="true"]'))?.focus();
      }
    }
    boardSwitcher?.render();
  }
}

function focusBoardTitleInput(boardId) {
  requestAnimationFrame(() => {
    const input = spacesGrid.querySelector(
      `[data-board-title-input="${boardId}"]`,
    );
    input?.focus();
    input?.select();
  });
}

function startBoardRename(boardId, { returnFocus = 'actions' } = {}) {
  if (
    boardRenameInFlight
    || catalogMutationInFlight
    || !boards.some((board) => board.id === boardId)
  ) return;
  editingBoardId = boardId;
  boardRenameReturnFocus = returnFocus;
  renderSpacesOverview();
  focusBoardTitleInput(boardId);
}

function cancelBoardRename({ restoreFocus = true } = {}) {
  const boardId = editingBoardId;
  editingBoardId = null;
  renderSpacesOverview();

  if (!restoreFocus || !boardId) return;
  requestAnimationFrame(() => {
    const selector = boardRenameReturnFocus === 'title'
      ? `[data-board-title="${boardId}"]`
      : `[data-board-actions="${boardId}"]`;
    spacesGrid.querySelector(selector)?.focus();
  });
}

async function renameBoard(boardId, rawTitle) {
  if (boardRenameInFlight || catalogMutationInFlight || editingBoardId !== boardId) return;

  const board = boards.find((candidate) => candidate.id === boardId);
  const title = rawTitle.trim();
  if (!board) return;

  if (!title) {
    announce('Board name cannot be empty.');
    focusBoardTitleInput(boardId);
    return;
  }

  if (title === board.title) {
    cancelBoardRename();
    return;
  }

  boardRenameInFlight = true;
  const input = spacesGrid.querySelector(
    `[data-board-title-input="${boardId}"]`,
  );
  if (input instanceof HTMLInputElement) input.disabled = true;

  try {
    const updatedBoard = await requestApi(`/boards/${boardId}/`, {
      method: 'PATCH',
      body: { title },
    });
    editingBoardId = null;
    applyBoardRecords(
      boards.map((candidate) => (
        candidate.id === updatedBoard.id ? updatedBoard : candidate
      )),
    );
    announce(`Board renamed to ${updatedBoard.title}.`);
  } catch (error) {
    announce(`Could not rename Board: ${error.message}`);
    if (input instanceof HTMLInputElement) input.disabled = false;
    focusBoardTitleInput(boardId);
  } finally {
    boardRenameInFlight = false;
  }
}

function openBoardDeleteConfirmation(boardId) {
  const board = boards.find((candidate) => candidate.id === boardId);
  if (!board || !auth || boardDeleteInFlight || deleteBoardDialog.open) return;
  if (boards.length <= 1) {
    announce('Keep at least one Board.');
    return;
  }
  if (blockEditsDuringAccountSync()) return;

  pendingBoardDeletionId = boardId;
  deleteBoardMessage.textContent = (
    `Delete “${board.title}”? Its card positions on this Board will be removed. `
    + 'The thoughts and their connections will remain.'
  );
  deleteBoardError.textContent = '';
  deleteBoardError.hidden = true;
  deleteBoardDialog.showModal();
}

function showBoardDeleteError(message) {
  deleteBoardError.textContent = message;
  deleteBoardError.hidden = false;
  announce(message);
}

async function deleteBoard(boardId) {
  if (boardDeleteInFlight || pendingBoardDeletionId !== boardId || !auth) return;

  const accountId = auth.id;
  const title = boards.find((board) => board.id === boardId)?.title || 'Board';
  boardDeleteInFlight = true;
  deleteBoardCancel.disabled = true;
  deleteBoardConfirm.disabled = true;
  deleteBoardConfirm.textContent = 'Deleting…';
  deleteBoardError.textContent = '';
  deleteBoardError.hidden = true;

  try {
    if (!isCloudMode()) {
      throw new Error('Wait until your saved thoughts finish loading, then try again.');
    }
    if (!navigator.onLine) {
      throw new Error('Connect to the internet before deleting this Board.');
    }
    await waitForOutboxToSettle(accountId);

    await boardMutationService.deleteBoard(boardId);
    deleteBoardDialog.close();
    if (auth?.id !== accountId) return;

    if (loadLastSpaceId() === boardId) {
      localStorage.removeItem(lastSpaceStorageKey());
    }
    applyBoardRecords(boards.filter((board) => board.id !== boardId));
    localStorage.removeItem(canvasCameraStorageKey(boardId));
    announce(`“${title}” deleted. Thoughts and connections remain.`);
    const refreshed = await loadServerThoughts({ silent: true });
    if (!refreshed && auth?.id === accountId) {
      announce('Board deleted, but thoughts could not be refreshed. Reload to sync.');
    }
  } catch (error) {
    if (auth?.id === accountId) {
      showBoardDeleteError(`Could not delete Board: ${error.message}`);
    }
  } finally {
    boardDeleteInFlight = false;
    deleteBoardCancel.disabled = false;
    deleteBoardConfirm.disabled = false;
    deleteBoardConfirm.textContent = 'Delete Board';
  }
}

function apiErrorMessage(payload) {
  if (!payload) return 'The server could not complete that request.';
  if (typeof payload.detail === 'string') return payload.detail;

  for (const value of Object.values(payload)) {
    if (Array.isArray(value) && value[0]) return value[0];
    if (typeof value === 'string') return value;
  }

  return 'The server could not complete that request.';
}

async function ensureSyncCapabilities() {
  if (syncCapabilities?.revision_sync === true) return true;
  if (!syncCapabilitiesPromise) {
    syncCapabilitiesPromise = requestApi('/health/', { authSnapshot: null })
      .then((payload) => {
        syncCapabilities = payload?.sync_schema === 2
          ? payload.capabilities
          : null;
        return syncCapabilities?.revision_sync === true;
      })
      .catch(() => false)
      .finally(() => {
        syncCapabilitiesPromise = null;
      });
  }

  const compatible = await syncCapabilitiesPromise;
  if (!compatible && !syncCompatibilityAnnounced) {
    syncCompatibilityAnnounced = true;
    announce('Cloud changes are paused until the server update is complete.');
  }
  return compatible;
}

function scheduleOutboxRetry(accountId) {
  window.clearTimeout(outboxRetryTimer);
  const delay = outboxRetryDelay;
  outboxRetryDelay = Math.min(outboxRetryDelay * 2, 30_000);
  outboxRetryTimer = window.setTimeout(() => {
    if (auth?.id === accountId) void flushOutbox();
  }, delay);
}

function patchFromCreatePayload(current, payload) {
  const patch = {};
  if (current.text !== payload.text) patch.text = payload.text;
  if (current.color !== payload.color) patch.color = payload.color;
  if (current.is_pinned !== payload.is_pinned) patch.is_pinned = payload.is_pinned;
  const metaPatch = diffMetaPatch(current.meta || {}, payload.meta || {});
  if (Object.keys(metaPatch).length) patch.meta_patch = metaPatch;
  return patch;
}

function setLocalThoughtRevision(thoughtId, revision) {
  if (!Number.isInteger(revision)) return;
  const thought = getThoughtById(thoughtId);
  if (!thought) return;
  thought.revision = revision;
  saveThoughts();
}

function operationChangesBoardPlacement(operation) {
  if (operation.type === 'create') {
    return Object.hasOwn(operation.payload?.meta || {}, 'canvas');
  }
  return (
    operation.type === 'patch'
    && Object.hasOwn(operation.patch?.meta_patch || {}, 'canvas')
  );
}

function applyServerBoardPlacement(operation, record, remainingOperations) {
  if (
    !record
    || !operationChangesBoardPlacement(operation)
    || remainingOperations.some((item) => (
      item.thoughtId === operation.thoughtId
      && item.status === 'pending'
      && operationChangesBoardPlacement(item)
    ))
  ) {
    return;
  }

  const thought = getThoughtById(operation.thoughtId);
  if (!thought) return;

  const nextMeta = cloneMeta(thought.meta);
  if (Object.hasOwn(record.meta || {}, 'canvas')) {
    nextMeta.canvas = cloneMeta(record.meta.canvas);
  } else {
    delete nextMeta.canvas;
  }
  thought.meta = nextMeta;
  thought.revision = record.revision;

  if (isCanvasSpace(activeSpaceId)) {
    renderThought(thought);
    measureThought(thought);
    applyCanvasPlacement(thought);
    renderThought(thought);
    rebuildConnectionLayer();
  }
  saveThoughts();
}

function rebaseQueuedThoughtOperations(operations, completedOperation, current) {
  return operations.flatMap((operation) => {
    if (operation.operationId === completedOperation.operationId) return [];
    if (operation.thoughtId !== completedOperation.thoughtId) return [operation];

    if (operation.type === 'create') {
      const patch = patchFromCreatePayload(current, operation.payload);
      if (!Object.keys(patch).length) return [];
      const { payload, ...rest } = operation;
      return [{
        ...rest,
        type: 'patch',
        status: 'pending',
        baseRevision: current.revision,
        patch,
      }];
    }

    return [{
      ...operation,
      baseRevision: current.revision,
    }];
  });
}

async function executeOutboxOperation(operation) {
  if (operation.type === 'create') {
    return requestApi(`/thoughts/${operation.thoughtId}/sync/`, {
      method: 'PUT',
      body: operation.payload,
    });
  }
  if (operation.type === 'patch') {
    return requestApi(`/thoughts/${operation.thoughtId}/sync/`, {
      method: 'PATCH',
      body: {
        base_revision: operation.baseRevision,
        ...operation.patch,
      },
    });
  }
  await requestApi(
    `/thoughts/${operation.thoughtId}/sync/?base_revision=${operation.baseRevision}`,
    { method: 'DELETE' },
  );
  return null;
}

function blockOutboxOperation(accountId, operation, error) {
  const operations = loadOutbox(accountId);
  const stored = operations.find((item) => item.operationId === operation.operationId);
  if (!stored) return;
  stored.status = error.status === 409 ? 'conflict' : 'blocked';
  stored.error = error.message;
  if (error.payload?.current) stored.serverThought = error.payload.current;
  saveOutbox(accountId, operations);
}

function rebaseRejectedCreate(accountId, operation, current) {
  const sameCreation = (
    Date.parse(current?.created_at) === Date.parse(operation.payload?.created_at)
  );
  if (!current || !sameCreation || !Number.isInteger(current.revision)) return false;

  const operations = loadOutbox(accountId);
  const stored = operations.find((item) => item.operationId === operation.operationId);
  if (!stored) return true;
  const patch = patchFromCreatePayload(current, stored.payload);
  if (!Object.keys(patch).length) {
    saveOutbox(accountId, operations.filter(
      (item) => item.operationId !== operation.operationId,
    ));
  } else {
    const { payload, ...rest } = stored;
    Object.assign(stored, rest, {
      type: 'patch',
      status: 'pending',
      baseRevision: current.revision,
      patch,
    });
    delete stored.payload;
    saveOutbox(accountId, operations);
  }
  setLocalThoughtRevision(operation.thoughtId, current.revision);
  return true;
}

async function flushOutbox() {
  if (!isCloudMode() || outboxFlushInFlight || !navigator.onLine) return;
  if (!await ensureSyncCapabilities()) return;

  const accountId = auth.id;
  const initialOperations = loadOutbox(accountId);
  const finishDiagnostics = pageLoadDiagnostics.begin('outbox:flush', {
    ...summarizeOutbox(initialOperations),
    blocking: false,
  });
  let flushedCount = 0;
  outboxFlushInFlight = true;
  window.clearTimeout(outboxRetryTimer);

  try {
    while (auth?.id === accountId && navigator.onLine) {
      const operation = loadOutbox(accountId).find((item) => item.status === 'pending');
      if (!operation) break;
      activeOutboxOperation = operation;

      let result;
      try {
        result = await executeOutboxOperation(operation);
      } catch (error) {
        if (
          error instanceof ApiError
          && error.status === 428
          && operation.type === 'create'
          && rebaseRejectedCreate(accountId, operation, error.payload?.current)
        ) {
          activeOutboxOperation = null;
          continue;
        }
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          blockOutboxOperation(accountId, operation, error);
          announce(error.status === 409
            ? 'A cloud change conflicts with a newer version and was paused.'
            : `A cloud change was paused: ${error.message}`);
          activeOutboxOperation = null;
          continue;
        }
        throw error;
      }

      if (auth?.id !== accountId) {
        finishDiagnostics('cancelled', {
          reason: 'account-changed',
          flushedCount,
        });
        return;
      }

      const storedOperations = loadOutbox(accountId);
      const remaining = result
        ? rebaseQueuedThoughtOperations(storedOperations, operation, result)
        : storedOperations.filter((item) => item.operationId !== operation.operationId);
      saveOutbox(accountId, remaining);
      if (result) {
        applyServerBoardPlacement(operation, result, remaining);
        setLocalThoughtRevision(operation.thoughtId, result.revision);
      }
      outboxRetryDelay = 2000;
      activeOutboxOperation = null;
      flushedCount += 1;
    }
    const remainingOperations = loadOutbox(accountId);
    if (auth?.id !== accountId || !navigator.onLine) {
      finishDiagnostics('cancelled', {
        reason: auth?.id !== accountId ? 'account-changed' : 'offline',
        flushedCount,
        ...summarizeOutbox(remainingOperations),
      });
    } else {
      finishDiagnostics('complete', {
        flushedCount,
        ...summarizeOutbox(remainingOperations),
      });
    }
  } catch (error) {
    finishDiagnostics('failed', {
      flushedCount,
      ...summarizeOutbox(loadOutbox(accountId)),
      ...pageLoadErrorDetails(error),
    });
    if (auth?.id === accountId) {
      announce(`Changes are safe on this device and will sync later: ${error.message}`);
      scheduleOutboxRetry(accountId);
    }
  } finally {
    activeOutboxOperation = null;
    outboxFlushInFlight = false;
    if (auth?.id && auth.id !== accountId && isCloudMode()) {
      void flushOutbox();
    }
  }
}

function captureBoardPositions() {
  return getBoardThoughts()
    .map((thought) => {
      const placement = getCanvasPlacement(thought, activeSpaceId);
      return {
        id: thought.id,
        x: placement.x,
        y: placement.y,
      };
    })
    .sort((first, second) => first.id.localeCompare(second.id));
}

function getBoardGraphLayoutInput() {
  const boardThoughts = getBoardThoughts();
  const boardIds = new Set(boardThoughts.map(({ id }) => id));
  return {
    cards: boardThoughts.map((thought) => {
      const placement = getCanvasPlacement(thought, activeSpaceId);
      return {
        id: thought.id,
        x: placement.x,
        y: placement.y,
        width: boardGeometry.cardWidth,
        height: boardGeometry.cardHeight,
        fixed: hasAnchor(thought),
      };
    }),
    connections: flattenConnections(thoughts).filter(({ sourceId, targetId }) => (
      boardIds.has(sourceId) && boardIds.has(targetId)
    )),
    magnetRelations: getEffectiveMagnetRelations().filter(({ parentId, childId }) => (
      boardIds.has(parentId) && boardIds.has(childId)
    )),
    geometry: boardGeometry,
  };
}

function finishBoardArrangeAnimation() {
  boardArrangeAnimationFinish?.();
}

function animateBoardPositions(positions) {
  finishBoardArrangeAnimation();
  const targets = new Map(positions.map((position) => [position.id, position]));
  const starts = new Map(getBoardThoughts().map((thought) => [thought.id, {
    x: thought.x,
    y: thought.y,
  }]));
  const duration = reducedMotionQuery.matches ? 0 : 360;

  return new Promise((resolve) => {
    let finished = false;
    const startedAt = performance.now();

    function finish() {
      if (finished) return;
      finished = true;
      if (boardArrangeAnimationFrame) cancelAnimationFrame(boardArrangeAnimationFrame);
      boardArrangeAnimationFrame = null;
      boardArrangeAnimationFinish = null;
      targets.forEach((target, thoughtId) => {
        const thought = getThoughtById(thoughtId);
        if (!thought) return;
        thought.x = target.x;
        thought.y = target.y;
        thought.vx = 0;
        thought.vy = 0;
        thought.rotation = 0;
        renderThought(thought);
      });
      rebuildConnectionLayer();
      scheduleCanvasMinimapRender();
      resolve();
    }

    boardArrangeAnimationFinish = finish;
    if (duration === 0) {
      finish();
      return;
    }

    function frame(timestamp) {
      const progress = Math.min(1, (timestamp - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 3;
      targets.forEach((target, thoughtId) => {
        const thought = getThoughtById(thoughtId);
        const start = starts.get(thoughtId);
        if (!thought || !start) return;
        thought.x = start.x + (target.x - start.x) * eased;
        thought.y = start.y + (target.y - start.y) * eased;
        renderThought(thought);
      });
      connectionRenderer.update();
      scheduleCanvasMinimapRender();

      if (progress < 1) boardArrangeAnimationFrame = requestAnimationFrame(frame);
      else finish();
    }

    boardArrangeAnimationFrame = requestAnimationFrame(frame);
  });
}

function stageBoardPositions(positions, records = null) {
  const recordById = new Map((records || []).map((record) => [record.id, record]));
  if (records && recordById.size !== positions.length) {
    throw new Error('The server returned an incomplete Board layout.');
  }
  if (records) {
    positions.forEach((position) => {
      const record = recordById.get(position.id);
      if (!record || !getCanvasPlacement({ meta: record.meta }, activeSpaceId)) {
        throw new Error('The server returned an invalid Board position.');
      }
    });
  }
  const staged = positions.map((position) => {
    const thought = getThoughtById(position.id);
    if (!thought) return null;

    const record = recordById.get(position.id);
    if (record) {
      thought.meta = cloneMeta(record.meta || {});
      thought.revision = record.revision;
      const serverPosition = getCanvasPlacement(thought, activeSpaceId);
      if (!serverPosition) {
        throw new Error('The server returned an invalid Board position.');
      }
      return { id: thought.id, ...serverPosition };
    }

    thought.meta = withCanvasPlacement(thought.meta, activeSpaceId, position);
    return {
      id: thought.id,
      ...getCanvasPlacement(thought, activeSpaceId),
    };
  }).filter(Boolean);

  return staged;
}

async function flushAndWaitForOutbox(accountId) {
  await flushOutbox();
  for (let attempt = 0; outboxFlushInFlight && attempt < 600; attempt += 1) {
    await new Promise((resolve) => window.setTimeout(resolve, 30));
    if (auth?.id !== accountId) throw new Error('The signed-in account changed.');
  }

  if (outboxFlushInFlight) {
    throw new Error('Cloud changes are still syncing. Try again in a moment.');
  }

  return loadOutbox(accountId);
}

async function waitForOutboxToSettle(accountId) {
  const pausedOperations = await flushAndWaitForOutbox(accountId);

  if (!pausedOperations.length) return;

  if (pausedOperations.every(isPausedBoardPlacementOnlyOperation)) {
    // A newly requested arrangement supersedes old Board coordinates. Fetch the
    // authoritative records before removing them so a failed request never loses
    // the device's paused operation.
    const records = await requestApi('/thoughts/');
    if (auth?.id !== accountId) throw new Error('The signed-in account changed.');

    const currentOperations = loadOutbox(accountId);
    const pausedOperationIds = new Set(
      pausedOperations.map((operation) => operation.operationId),
    );
    const outboxIsUnchanged = (
      currentOperations.length === pausedOperations.length
      && currentOperations.every((operation) => (
        pausedOperationIds.has(operation.operationId)
        && isPausedBoardPlacementOnlyOperation(operation)
      ))
    );
    if (!outboxIsUnchanged) {
      throw new Error('The Board changed while cloud data was being refreshed. Try again.');
    }

    saveOutbox(accountId, []);
    applyServerThoughts(records);
    announce('An old paused Board position was replaced with the latest cloud version.');
    return;
  }

  throw new Error(
    'A paused text, relationship, creation, or deletion change must be resolved before arranging the Board.',
  );
}

async function prepareCloudBoardMutation(thoughtIds) {
  if (!isCloudMode()) {
    throw new Error('Wait until your saved thoughts finish loading.');
  }
  if (!navigator.onLine) {
    throw new Error('Connect to the internet before changing a saved Board.');
  }

  const compatible = await ensureSyncCapabilities();
  if (compatible && !syncCapabilities?.board_placement_batch?.includes(1)) {
    syncCapabilities = null;
    await ensureSyncCapabilities();
  }
  if (!syncCapabilities?.board_placement_batch?.includes(1)) {
    throw new Error('The server needs the Board placement update first.');
  }

  const accountId = auth.id;
  await waitForOutboxToSettle(accountId);
  if (auth?.id !== accountId) throw new Error('The signed-in account changed.');

  const missingRevision = [...new Set(thoughtIds)].some((thoughtId) => {
    const thought = getThoughtById(thoughtId);
    return !thought || !Number.isInteger(thought.revision) || thought.revision < 1;
  });
  if (missingRevision) {
    throw new Error('Some selected cards are not ready to sync yet.');
  }
}

async function prepareCloudBoardLayout() {
  if (!isCloudMode()) {
    throw new Error('Wait until your saved thoughts finish loading.');
  }
  if (!navigator.onLine) {
    throw new Error('Connect to the internet before arranging the saved Board.');
  }
  const compatible = await ensureSyncCapabilities();
  if (compatible && !syncCapabilities?.board_layout?.includes(1)) {
    // A page opened before a backend restart can hold a valid-but-stale health
    // response. Refresh once so the new capability works without a page reload.
    syncCapabilities = null;
    await ensureSyncCapabilities();
  }
  if (!syncCapabilities?.board_layout?.includes(1)) {
    throw new Error('The server needs the Board layout update first.');
  }

  const accountId = auth.id;
  await waitForOutboxToSettle(accountId);
  if (auth?.id !== accountId) throw new Error('The signed-in account changed.');
}

async function persistCloudBoardPositions(positions) {
  const positionsById = new Map(positions.map((position) => [position.id, position]));
  const boardThoughts = getBoardThoughts();
  if (
    positionsById.size !== boardThoughts.length
    || boardThoughts.some((thought) => !positionsById.has(thought.id))
  ) {
    throw new Error('The Board changed while it was being arranged.');
  }

  return requestApi('/thoughts/board-layout/', {
    method: 'POST',
    body: {
      board_id: activeSpaceId,
      placements: boardThoughts.map((thought) => ({
        id: thought.id,
        x: positionsById.get(thought.id).x,
        y: positionsById.get(thought.id).y,
        base_revision: thought.revision,
      })),
    },
  });
}

function boardPositionsMatch(first, second) {
  if (first.length !== second.length) return false;
  const secondById = new Map(second.map((position) => [position.id, position]));
  return first.every((position) => {
    const other = secondById.get(position.id);
    return other && position.x === other.x && position.y === other.y;
  });
}

async function arrangeBoard() {
  if (boardArrangeInFlight || !isCanvasSpace(activeSpaceId)) return;
  if (magnetEditor || connectionEditor || thoughtEditor.isOpen()) {
    const message = 'Finish editing the current card first.';
    announce(message);
    showBoardActionMessage(message);
    return;
  }
  if (auth && blockEditsDuringAccountSync()) {
    showBoardActionMessage('Wait until your saved thoughts finish loading.');
    return;
  }

  boardArrangeInFlight = true;
  canvas.classList.add('is-arranging');
  renderBoardArrangeControl();
  hideBoardActionMessage();

  try {
    if (auth) await prepareCloudBoardLayout();

    const before = captureBoardPositions();
    if (before.length < 2) {
      const message = 'Add at least two cards to arrange the Board.';
      announce(message);
      showBoardActionMessage(message);
      return;
    }
    const positions = calculateBoardGraphLayout(getBoardGraphLayoutInput());
    if (boardPositionsMatch(before, positions)) {
      const message = 'The Board is already arranged.';
      announce(message);
      showBoardActionMessage(message);
      return;
    }

    let records = null;
    if (auth) {
      const response = await persistCloudBoardPositions(positions);
      records = response.thoughts;
    }
    const stagedPositions = stageBoardPositions(positions, records);
    await animateBoardPositions(stagedPositions);
    saveThoughts();
    showBoardArrangeUndo({
      spaceId: activeSpaceId,
      positions: before,
    });
    announce('Board arranged by connections.');
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      await loadServerThoughts();
      const message = 'The Board changed elsewhere. The latest version was reloaded.';
      announce(message);
      showBoardActionMessage(message);
    } else {
      const message = `Could not arrange the Board: ${error.message}`;
      announce(message);
      showBoardActionMessage(message, { duration: 8_000 });
    }
  } finally {
    boardArrangeInFlight = false;
    canvas.classList.remove('is-arranging');
    renderBoardArrangeControl();
  }
}

async function undoBoardArrange(snapshot) {
  if (
    !snapshot
    || boardArrangeInFlight
    || snapshot.spaceId !== activeSpaceId
    || !isCanvasSpace(activeSpaceId)
  ) {
    hideBoardActionMessage();
    return;
  }

  const currentIds = new Set(getBoardThoughts().map(({ id }) => id));
  if (
    snapshot.positions.length !== currentIds.size
    || snapshot.positions.some(({ id }) => !currentIds.has(id))
  ) {
    hideBoardActionMessage();
    announce('The Board changed, so that arrangement can no longer be undone.');
    return;
  }

  boardArrangeInFlight = true;
  canvas.classList.add('is-arranging');
  renderBoardArrangeControl();

  try {
    if (auth) await prepareCloudBoardLayout();
    let records = null;
    if (auth) {
      const response = await persistCloudBoardPositions(snapshot.positions);
      records = response.thoughts;
    }
    const stagedPositions = stageBoardPositions(snapshot.positions, records);
    await animateBoardPositions(stagedPositions);
    saveThoughts();
    hideBoardActionMessage();
    announce('Board arrangement undone.');
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      await loadServerThoughts();
      hideBoardActionMessage();
      const message = 'The Board changed elsewhere. The latest version was reloaded.';
      announce(message);
      showBoardActionMessage(message);
    } else {
      const message = `Could not undo the arrangement: ${error.message}`;
      announce(message);
      showBoardActionMessage(message, { duration: 8_000 });
    }
  } finally {
    boardArrangeInFlight = false;
    canvas.classList.remove('is-arranging');
    renderBoardArrangeControl();
  }
}

async function requestThoughtListPage({
  limit,
  cursor = null,
  query = '',
  knowledgeKinds = [],
  anchored = null,
  resolved = null,
} = {}) {
  const payload = await requestApi(buildThoughtListPath({
    limit,
    cursor,
    query,
    knowledgeKinds,
    anchored,
    resolved,
  }));
  return normalizeThoughtListResponse(payload);
}

function serverRecordsToClientThoughts(records) {
  const layouts = new Map(thoughts.map((thought) => [thought.id, thought]));
  const serverThoughts = records.slice(0, MAX_THOUGHTS).map((record) => {
    const currentLayout = layouts.get(record.id);
    const serverOwnsBoardPosition = (
      isCanvasSpace(activeSpaceId)
      && getCanvasPlacement({ meta: record.meta }, activeSpaceId)
    );
    return apiThoughtToClientThought(
      record,
      serverOwnsBoardPosition
        ? { ...currentLayout, x: undefined, y: undefined }
        : currentLayout,
    );
  });
  const visibleThoughts = auth
    ? applyOutboxOperations(serverThoughts, loadOutbox(auth.id))
    : serverThoughts;

  return visibleThoughts;
}

function applyServerThoughts(records) {
  replaceThoughts(serverRecordsToClientThoughts(records));
}

function syncThoughtElementVisibility(thought) {
  syncMountedThoughtElement(thought);
}

function mergeClientThoughts(nextThoughts, byId) {
  const merged = [];
  const layoutBounds = canvas.getBoundingClientRect();

  nextThoughts.forEach((next) => {
    const existing = byId.get(next.id);

    if (existing) {
      const element = existing.element;
      const width = existing.width;
      const height = existing.height;
      Object.assign(existing, next, { element, width, height });
      merged.push(existing);
      return;
    }

    if (thoughts.length >= MAX_THOUGHTS) return;

    const thought = createThoughtRecord(next.text, next, layoutBounds);
    registerThought(thought);
    byId.set(thought.id, thought);
    merged.push(thought);
  });

  return merged;
}

function finalizeServerThoughtMerge() {
  rebuildThoughtIndex();
  repairMagnetRelations();
  rebuildMagnetComponents({ preserveVisibility: true });
  initializeThoughtVisibility();
  syncMountedThoughtElements();
  getMountedThoughts().forEach((thought) => {
    if (isCanvasSpace(activeSpaceId)) applyCanvasPlacement(thought);
    else if (isFlowSpace(activeSpaceId) && thought.pinned) applyPinnedLayout(thought);
    measureThought(thought);
    renderThought(thought);
  });
  rebuildConnectionLayer();
  updateUi();
  saveThoughts();
}

function mergeServerThoughts(records) {
  if (!Array.isArray(records) || !records.length) return [];

  const byId = new Map(thoughts.map((thought) => [thought.id, thought]));
  const merged = mergeClientThoughts(serverRecordsToClientThoughts(records), byId);

  finalizeServerThoughtMerge();

  return merged;
}

function yieldToBrowser() {
  if (typeof window.scheduler?.yield === 'function') {
    return window.scheduler.yield();
  }

  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

async function mergeServerThoughtsProgressively(records, { isCurrent } = {}) {
  if (!Array.isArray(records) || !records.length) return true;

  const byId = new Map(thoughts.map((thought) => [thought.id, thought]));
  const nextThoughts = serverRecordsToClientThoughts(records);

  for (let offset = 0; offset < nextThoughts.length; offset += BACKGROUND_THOUGHT_MERGE_BATCH_SIZE) {
    if (isCurrent && !isCurrent()) return false;

    mergeClientThoughts(
      nextThoughts.slice(offset, offset + BACKGROUND_THOUGHT_MERGE_BATCH_SIZE),
      byId,
    );
    await yieldToBrowser();
  }

  if (isCurrent && !isCurrent()) return false;
  finalizeServerThoughtMerge();
  return true;
}

async function loadRemainingServerThoughts({
  cursor,
  requestId,
  silent = false,
} = {}) {
  let nextCursor = cursor;
  let pageNumber = 2;
  let loadedCount = 0;
  const finishBackground = pageLoadDiagnostics.begin('thoughts:background-load', {
    blocking: false,
    pageSize: BACKGROUND_THOUGHT_PAGE_SIZE,
  });

  while (nextCursor) {
    if (!auth || syncPending || requestId !== serverThoughtsRequestId) {
      finishBackground('cancelled', { loadedCount, pageCount: pageNumber - 2 });
      return false;
    }

    const finishRequest = pageLoadDiagnostics.begin('thoughts:background-page:request', {
      pageNumber,
      limit: BACKGROUND_THOUGHT_PAGE_SIZE,
    });
    let finishApply = null;
    try {
      const page = await requestThoughtListPage({
        limit: BACKGROUND_THOUGHT_PAGE_SIZE,
        cursor: nextCursor,
      });
      finishRequest('complete', {
        pageNumber,
        resultCount: page.results.length,
        hasMore: Boolean(page.nextCursor),
      });

      if (!auth || syncPending || requestId !== serverThoughtsRequestId) {
        finishBackground('cancelled', { loadedCount, pageCount: pageNumber - 2 });
        return false;
      }

      finishApply = pageLoadDiagnostics.begin('thoughts:background-page:apply', {
        pageNumber,
        resultCount: page.results.length,
        batchSize: BACKGROUND_THOUGHT_MERGE_BATCH_SIZE,
      });
      const applied = await mergeServerThoughtsProgressively(page.results, {
        isCurrent: () => Boolean(
          auth
          && !syncPending
          && requestId === serverThoughtsRequestId
        ),
      });
      if (!applied) {
        finishApply('cancelled');
        finishBackground('cancelled', { loadedCount, pageCount: pageNumber - 2 });
        return false;
      }
      serverThoughtsNextCursor = page.nextCursor;
      finishApply('complete', { totalThoughtCount: thoughts.length });
      loadedCount += page.results.length;
      nextCursor = page.nextCursor;
      renderBoardExpansionControls();

      if (isSpatialSpace(activeSpaceId)) refreshSpatialGraph();
      pageNumber += 1;
    } catch (error) {
      finishRequest('failed', {
        pageNumber,
        ...pageLoadErrorDetails(error),
      });
      finishApply?.('failed', {
        pageNumber,
        ...pageLoadErrorDetails(error),
      });
      finishBackground('failed', {
        loadedCount,
        pageCount: pageNumber - 2,
        ...pageLoadErrorDetails(error),
      });
      if (!silent && requestId === serverThoughtsRequestId) {
        announce(`Could not load all saved thoughts: ${error.message}`);
      }
      return false;
    }
  }

  finishBackground('complete', {
    loadedCount,
    pageCount: pageNumber - 2,
    totalThoughtCount: thoughts.length,
  });
  return true;
}

async function loadServerThoughts({ silent = false } = {}) {
  if (!auth || syncPending) return false;

  const requestId = ++serverThoughtsRequestId;
  const finishInitialLoad = pageLoadDiagnostics.begin('thoughts:initial-load', {
    limit: INITIAL_THOUGHT_PAGE_SIZE,
    silent,
  });
  const finishRequest = pageLoadDiagnostics.begin('thoughts:first-page:request', {
    limit: INITIAL_THOUGHT_PAGE_SIZE,
  });
  let finishApply = null;

  try {
    const page = await requestThoughtListPage({
      limit: INITIAL_THOUGHT_PAGE_SIZE,
    });
    finishRequest('complete', {
      resultCount: page.results.length,
      hasMore: Boolean(page.nextCursor),
    });

    if (!auth || syncPending || requestId !== serverThoughtsRequestId) {
      finishInitialLoad('cancelled');
      return false;
    }

    finishApply = pageLoadDiagnostics.begin('thoughts:first-page:apply', {
      resultCount: page.results.length,
    });
    applyServerThoughts(page.results);
    finishApply('complete', { totalThoughtCount: thoughts.length });
    serverThoughtsNextCursor = page.nextCursor;
    renderBoardExpansionControls();
    if (page.nextCursor) {
      pageLoadDiagnostics.mark('thoughts:background-load:scheduled', {
        blocking: false,
        pageSize: BACKGROUND_THOUGHT_PAGE_SIZE,
      });
      void loadRemainingServerThoughts({
        cursor: page.nextCursor,
        requestId,
        silent,
      });
    }
    finishInitialLoad('complete', {
      firstPageCount: page.results.length,
      totalThoughtCount: thoughts.length,
      backgroundPending: Boolean(page.nextCursor),
    });
    if (!silent) announce('Your saved thoughts are ready.');
    return true;
  } catch (error) {
    finishRequest('failed', pageLoadErrorDetails(error));
    finishApply?.('failed', pageLoadErrorDetails(error));
    finishInitialLoad('failed', pageLoadErrorDetails(error));
    if (!silent) announce(`Could not load saved thoughts: ${error.message}`);
    return false;
  }
}

async function syncGuestThoughts({ silent = false } = {}) {
  if (!auth || syncInFlight) return false;
  const finishSync = pageLoadDiagnostics.begin('thoughts:guest-sync');
  const finishCapabilities = pageLoadDiagnostics.begin('sync-capabilities:check');
  if (!await ensureSyncCapabilities()) {
    finishCapabilities('failed');
    syncPending = true;
    finishSync('failed', { reason: 'capabilities-unavailable' });
    return false;
  }
  finishCapabilities('complete');

  const accountId = auth.id;
  let pending = loadPendingThoughts(accountId);
  if (!pending.length && thoughts.length) {
    storePendingThoughts(accountId);
    localStorage.removeItem(STORAGE_KEY);
    pending = loadPendingThoughts(accountId);
  }

  if (!pending.length) {
    syncPending = false;
    const ready = await loadServerThoughts({ silent });
    finishSync(ready ? 'complete' : 'failed', {
      pendingThoughtCount: 0,
      reason: ready ? undefined : 'first-page-load-failed',
    });
    return ready;
  }

  const operationId = ++syncOperationId;
  syncInFlight = true;
  let receipt = null;
  const finishRequest = pageLoadDiagnostics.begin('thoughts:guest-sync:request', {
    pendingThoughtCount: pending.length,
  });
  try {
    const response = await requestApi('/thoughts/sync/', {
      method: 'POST',
      body: {
        thoughts: serializeThoughtsForSync(pending),
        response_mode: 'receipt',
      },
    });
    receipt = parseThoughtSyncReceipt(response);
    if (!receipt) {
      throw new Error('The server returned an invalid sync receipt.');
    }
    finishRequest('complete', {
      createdCount: receipt.createdIds.length,
      alreadyPresentCount: receipt.alreadyPresentIds.length,
    });

    if (auth?.id !== accountId || operationId !== syncOperationId) {
      finishSync('cancelled', { reason: 'account-changed' });
      return false;
    }

    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(pendingSyncStorageKey(accountId));
    syncPending = false;
  } catch (error) {
    finishRequest('failed', pageLoadErrorDetails(error));
    if (auth?.id !== accountId || operationId !== syncOperationId) {
      finishSync('cancelled', { reason: 'account-changed' });
      return false;
    }

    if (/up to \d+ thoughts/i.test(error.message)) {
      syncPending = false;
      const loaded = await loadServerThoughts();
      if (loaded) {
        announce('Your account is full. Delete saved thoughts to import the local ones.');
      } else {
        syncPending = true;
      }
      finishSync('failed', {
        reason: 'account-capacity',
        recoveredServerState: loaded,
      });
      return false;
    }

    syncPending = true;
    finishSync('failed', pageLoadErrorDetails(error));
    announce(`Could not sync local thoughts. They are still safe on this device: ${error.message}`);
    return false;
  } finally {
    if (operationId === syncOperationId) syncInFlight = false;
  }

  const ready = await loadServerThoughts({ silent });
  finishSync(ready ? 'complete' : 'failed', {
    pendingThoughtCount: pending.length,
    createdCount: receipt.createdIds.length,
    alreadyPresentCount: receipt.alreadyPresentIds.length,
    totalThoughtCount: thoughts.length,
    reason: ready ? undefined : 'first-page-load-failed',
  });
  return ready;
}

async function restoreAuthenticatedThoughts({ silent = false } = {}) {
  const finishDiagnostics = pageLoadDiagnostics.begin('thoughts:restore', {
    mode: syncPending ? 'sync-pending' : 'server-load',
    silent,
  });
  try {
    let ready;
    if (syncPending) {
      ready = await syncGuestThoughts({ silent });
    } else {
      ready = await loadServerThoughts({ silent });
    }

    if (ready && auth) {
      serverStateReady = true;
      renderBoardExpansionControls();
    }
    if (isCloudMode()) void flushOutbox();
    finishDiagnostics(ready ? 'complete' : 'failed', {
      thoughtCount: thoughts.length,
      backgroundPending: Boolean(serverThoughtsNextCursor),
    });
    return ready;
  } catch (error) {
    finishDiagnostics('failed', pageLoadErrorDetails(error));
    throw error;
  }
}

function setupPanelRefreshButton(button) {
  if (!button) return;
  button.innerHTML = refreshIconSvg;
  button.addEventListener('click', () => void refreshThoughtsManually());
}

function setManualRefreshStatus(status) {
  window.clearTimeout(manualRefreshTimer);
  manualRefreshStatus = status;
  updateManualRefreshControls();

  if (status === 'updated' || status === 'error') {
    manualRefreshTimer = window.setTimeout(() => {
      manualRefreshStatus = 'idle';
      updateManualRefreshControls();
    }, 1000);
  }
}

function updateManualRefreshControls() {
  const buttons = [
    historyRefresh,
    connectionSearchRefresh,
  ].filter(Boolean);
  const refreshing = manualRefreshStatus === 'refreshing';

  buttons.forEach((button) => {
    button.hidden = !auth;
    button.disabled = refreshing || syncInFlight || syncPending;
    button.classList.toggle('is-refreshing', refreshing);
    button.classList.toggle('is-updated', manualRefreshStatus === 'updated');
    button.classList.toggle('is-error', manualRefreshStatus === 'error');
    button.setAttribute(
      'aria-label',
      refreshing ? 'Refreshing thoughts' : 'Refresh thoughts',
    );
  });
}

function captureManualRefreshUiSnapshot() {
  return {
    historyOpen: historyDialog.open,
    historyQuery: historySearch.value,
    historyFilters,
    historyScrollTop: historyScroll.scrollTop,
    connectionSearchOpen: isConnectionSearchOpen(),
    connectionSearchQuery: connectionSearchInput.value,
    connectionSearchActiveIndex,
    connectionEditor: connectionEditor
      ? {
          sourceId: connectionEditor.sourceId,
          selectedTargetIds: [...connectionEditor.selectedTargetIds],
        }
      : null,
  };
}

function restoreConnectionEditorSnapshot(snapshot) {
  if (!snapshot?.connectionEditor) return false;
  if (!getSpaceCapabilities(activeSpaceId).connections) return false;

  const source = getThoughtById(snapshot.connectionEditor.sourceId);
  if (!source) {
    announce('Connection source is no longer available.');
    return false;
  }

  const availableIds = new Set(thoughts.map((thought) => thought.id));
  connectionEditor = {
    sourceId: source.id,
    selectedTargetIds: new Set(
      snapshot.connectionEditor.selectedTargetIds.filter((targetId) => (
        targetId !== source.id && availableIds.has(targetId)
      )),
    ),
  };
  renderConnectionUi();
  return true;
}

function rerenderOpenThoughtPanels(snapshot = {}) {
  const connectionEditorRestored = restoreConnectionEditorSnapshot(snapshot);

  if (
    connectionEditorRestored
    && snapshot.connectionSearchOpen
    && canUseConnectionSearch()
  ) {
    connectionSearchInput.value = snapshot.connectionSearchQuery || '';
    connectionSearchActiveIndex = Number.isInteger(snapshot.connectionSearchActiveIndex)
      ? snapshot.connectionSearchActiveIndex
      : 0;
    connectionSearchThoughtIds = [];
    connectionSearchNextCursor = null;
    connectionSearchHasMore = false;
    connectionSearchLoading = false;
    connectionSearchRequestId += 1;
    connectionSearchPanel.hidden = false;
    connectionSearchTrigger.setAttribute('aria-expanded', 'true');
    renderConnectionSearchResults();
    connectionSearchInput.focus({ preventScroll: true });
    if (auth) void loadConnectionSearchPage({ reset: true });
  }

  if (snapshot.historyOpen && historyDialog.open) {
    historySearch.value = snapshot.historyQuery || '';
    historyFilters = createHistoryFilters(snapshot.historyFilters);
    historyFilterControls.render(historyFilters);
    if (auth) {
      resetHistoryResults();
      renderHistory();
      void loadHistoryPage({ reset: true });
    } else {
      renderHistory();
      historyScroll.scrollTop = snapshot.historyScrollTop || 0;
    }
  }

  if (anchorsDialog.open) renderAnchors();
  renderThoughtInspector();
  updateManualRefreshControls();
}

async function refreshThoughtsManually() {
  if (!auth) {
    announce('Sign in to refresh thoughts.');
    return false;
  }

  if (syncPending || syncInFlight) {
    announce('Your local thoughts are being synced. Please try again in a moment.');
    return false;
  }

  if (manualRefreshInFlight) return manualRefreshInFlight;

  const snapshot = captureManualRefreshUiSnapshot();
  const previousIds = new Set(thoughts.map((thought) => thought.id));
  setManualRefreshStatus('refreshing');

  manualRefreshInFlight = (async () => {
    const ready = await restoreAuthenticatedThoughts({ silent: true });

    if (!ready) {
      setManualRefreshStatus('error');
      announce('Could not refresh thoughts.');
      return false;
    }

    historyNeedsRefresh = true;
    const newCount = thoughts.filter((thought) => !previousIds.has(thought.id)).length;
    rerenderOpenThoughtPanels(snapshot);
    setManualRefreshStatus('updated');
    announce(newCount ? `${newCount} new thoughts loaded.` : 'Thoughts updated.');
    return true;
  })().finally(() => {
    manualRefreshInFlight = null;
    updateManualRefreshControls();
  });

  return manualRefreshInFlight;
}

async function addThought(draft, { relationTargetId = null } = {}) {
  const validation = validateThoughtDraft(draft, {
    maximumTextLength: MAX_THOUGHT_TEXT_LENGTH,
  });
  if (!validation.valid) {
    announce(validation.message);
    return false;
  }
  const contentPatch = createThoughtContentPatch(draft);
  const text = contentPatch.text;

  if (magnetEditor || connectionEditor) {
    announce('Finish the current card relationship first.');
    return false;
  }

  if (boardArrangeInFlight) {
    announce('Wait until the Board finishes arranging.');
    return false;
  }

  if (blockEditsDuringAccountSync()) return false;

  if (thoughts.length >= MAX_THOUGHTS) {
    announce(`You can keep up to ${MAX_THOUGHTS} thoughts. Delete one to add a new thought.`);
    return false;
  }

  const meta = mergeMetaPatch({}, contentPatch.meta_patch);

  const targetSpaceId = activeSpaceId;
  const addingToBoard = isCanvasSpace(targetSpaceId);
  const addingToSpatial = isSpatialSpace(targetSpaceId);
  const relationTarget = addingToSpatial && relationTargetId
    ? getThoughtById(relationTargetId)
    : null;
  if (
    relationTarget
    && getOutgoingConnections(relationTarget).length >= MAX_CONNECTIONS_PER_THOUGHT
  ) {
    announce(`A thought can have up to ${MAX_CONNECTIONS_PER_THOUGHT} connections.`);
    return false;
  }
  const thoughtId = crypto.randomUUID();
  const thought = createThoughtRecord(
    text,
    {
      id: thoughtId,
      createdAt: Date.now(),
      meta,
    },
  );
  registerThought(thought);
  if (addingToBoard) {
    mountThoughtElement(thought, { deferReveal: true });
  }
  const displacedBoardThoughts = addingToBoard
    ? placeThoughtInVisibleCanvas(thought)
    : [];
  if (relationTarget) {
    reconcileConnections(relationTarget, [
      ...getOutgoingConnections(relationTarget).map(({ targetId }) => targetId),
      thought.id,
    ]);
  }
  rebuildMagnetComponents();
  syncMountedThoughtElement(thought);
  updateUi();
  saveThoughts();
  if (addingToSpatial && activeSpaceId === targetSpaceId) {
    if (
      spatialScope.mode === SpatialScopeMode.CONTEXT
      && !isThoughtInSpatialScope(thought.id)
    ) {
      spatialScope = createContextSpatialScope(buildSpatialSourceGraph(), thought.id);
      clearSpatialNavigationHistory();
    }
    refreshSpatialGraph({
      transition: relationTarget
        ? {
            kind: SpatialGraphTransitionKind.INSERT_LINKED_NODE,
            nodeId: thought.id,
            anchorId: relationTarget.id,
          }
        : null,
    });
    selectThought(thought);
  }

  if (isCloudMode()) {
    enqueueThoughtCreate(thought);
    displacedBoardThoughts.forEach((displacedThought) => (
      enqueueThoughtMetaPatch(displacedThought, ['canvas'])
    ));
    if (relationTarget) enqueueThoughtMetaPatch(relationTarget, ['connections']);
    announce(relationTarget ? 'Related thought added.' : 'Thought added.');
  } else {
    announce(relationTarget
      ? 'Related thought added locally. Sign in to save thoughts to your account.'
      : 'Thought added locally. Sign in to save thoughts to your account.');
  }

  return true;
}

function togglePinned(thought) {
  if (isCanvasSpace(activeSpaceId) || isSpatialSpace(activeSpaceId)) {
    announce(isSpatialSpace(activeSpaceId)
      ? 'Spatial cards stay in place without pins.'
      : 'Board cards stay in place without pins.');
    return;
  }
  if (magnetEditor || connectionEditor) {
    announce('Finish the current card relationship first.');
    return;
  }
  if (blockEditsDuringAccountSync()) return;
  if (getPersistedMagnetParents(thought).length || isPersistedMagnetParent(thought)) {
    announce('Disconnect this thought before pinning it.');
    return;
  }

  thought.pinned = !thought.pinned;
  if (thought.pinned) {
    constrainThought(thought);
    thought.vx = 0;
    thought.vy = 0;
    thought.rotation = 0;
    thought.meta = {
      ...(thought.meta || {}),
      layout: normalizedLayout(thought),
    };
    showThought(thought);
  } else {
    thought.meta = { ...(thought.meta || {}) };
    delete thought.meta.layout;
    thought.vx = randomVelocity();
    thought.vy = randomVelocity();
    thought.rotation = randomBetween(-2.5, 2.5);
  }

  rebuildMagnetComponents();
  if (thought.pinned) updatePinnedLayoutMeta(thought);

  renderThought(thought);
  saveThoughts();
  announce(thought.pinned ? 'Thought pinned.' : 'Thought unpinned.');

  if (isCloudMode()) enqueueThoughtPatch(thought, {
    is_pinned: thought.pinned,
    meta_patch: metaPatchFromThought(thought, ['layout']),
  });
}

function supportsAnchors() {
  return isCanvasSpace(activeSpaceId) || isSpatialSpace(activeSpaceId);
}

function toggleThoughtAnchor(thought) {
  if (!supportsAnchors()) return;
  if (magnetEditor || connectionEditor) {
    announce('Finish the current card relationship first.');
    return;
  }
  if (blockEditsDuringAccountSync()) return;

  const anchored = hasAnchor(thought);
  thought.meta = anchored
    ? withoutAnchor(thought.meta)
    : withAnchor(thought.meta);

  renderThought(thought);
  saveThoughts();
  if (isCloudMode()) enqueueThoughtMetaPatch(thought, ['navigation']);
  if (anchorsDialog.open) renderAnchors();
  if (isCanvasSpace(activeSpaceId) || isSpatialSpace(activeSpaceId)) {
    renderThoughtInspector();
  }
  announce(anchored ? 'Anchor removed.' : 'Anchor added.');
}

function detachLocalMagnetChildren(parentId) {
  const changedThoughts = getPersistedMagnetChildren(parentId);
  changedThoughts.forEach((child) => {
    writeMagnetParents(
      child,
      getPersistedMagnetParents(child).filter(
        (relation) => relation.parentId !== parentId,
      ),
    );
  });

  if (!changedThoughts.length) return;
  rebuildMagnetComponents();
  saveThoughts();
  if (isCloudMode()) {
    changedThoughts.forEach((child) => enqueueThoughtMetaPatch(child, ['magnet']));
  }
  renderRelationshipUi();
}

function removeThought(thought) {
  if (magnetEditor || connectionEditor) {
    announce('Finish the current card relationship first.');
    return;
  }
  if (blockEditsDuringAccountSync()) return;
  if (thought.id === composerRelationTargetId) clearComposerRelation();
  if (knowledgeKindEditor?.thoughtId === thought.id) knowledgeKindPicker.close();
  if (isPersistedMagnetParent(thought)) detachLocalMagnetChildren(thought.id);
  const changedConnectionSources = detachIncomingConnections(thoughts, thought.id);
  if (isCloudMode()) {
    changedConnectionSources.forEach((source) => (
      enqueueThoughtMetaPatch(source, ['connections'])
    ));
    enqueueThoughtDelete(thought);
  }
  removeThoughtElement(thought);
}

function removeThoughtFromBoard(thought) {
  if (
    !isCanvasSpace(activeSpaceId)
    || boardArrangeInFlight
    || connectionEditor
    || magnetEditor
    || blockEditsDuringAccountSync()
  ) return false;

  const position = thought ? getCanvasPlacement(thought, activeSpaceId) : null;
  if (!thought || !position) return false;

  const snapshot = {
    thoughtId: thought.id,
    boardId: activeSpaceId,
    position: { ...position },
  };
  thought.meta = withoutCanvasPlacement(thought.meta, snapshot.boardId);
  if (selectedThoughtId === thought.id) clearThoughtSelection();
  removeThoughtFromBoardSelection(thought.id);
  syncThoughtElementVisibility(thought);
  rebuildConnectionLayer();
  updateUi();
  saveThoughts();
  if (isCloudMode()) enqueueThoughtMetaPatch(thought, ['canvas']);

  const boardName = getSpaces().find(({ id }) => id === snapshot.boardId)?.label || 'Board';
  showBoardActionMessage(`Removed from “${boardName}”`, {
    onUndo: () => undoRemoveFromBoard(snapshot),
    undoKind: 'remove',
    duration: 15_000,
  });
  announce(`Thought removed from ${boardName}.`);
  return true;
}

function undoRemoveFromBoard({ thoughtId, boardId, position }) {
  if (boardArrangeInFlight || blockEditsDuringAccountSync()) {
    hideBoardActionMessage();
    return;
  }

  const thought = getThoughtById(thoughtId);
  if (!thought || hasCanvasPlacement(thought, boardId)) {
    hideBoardActionMessage();
    return;
  }

  thought.meta = withCanvasPlacement(thought.meta, boardId, position);
  if (activeSpaceId === boardId) {
    applyCanvasPlacement(thought);
    syncThoughtElementVisibility(thought);
    renderThought(thought);
  }
  rebuildConnectionLayer();
  updateUi();
  saveThoughts();
  if (isCloudMode()) enqueueThoughtMetaPatch(thought, ['canvas']);
  hideBoardActionMessage();
  announce('Thought restored to Board.');
}

function removeThoughtElement(thought) {
  if (draggedThought === thought) stopDrag();
  removeThoughtFromBoardSelection(thought.id);

  const finalizeRemoval = () => {
    unmountThoughtElement(thought);
    unregisterThought(thought);
    rebuildMagnetComponents();
    renderRelationshipUi();
    rebuildConnectionLayer();
    if (isSpatialSpace(activeSpaceId)) refreshSpatialGraph();
    updateUi();
    saveThoughts();
    announce('Thought deleted.');
  };

  if (!thought.element) {
    finalizeRemoval();
    return;
  }

  thought.element.classList.add('is-removing');
  window.setTimeout(finalizeRemoval, 180);
}

function beginDrag(event, thought) {
  if (event.button !== 0) return;
  if (event.target.closest('button, select, input, textarea, a')) return;
  if (thoughtEditor.isOpen()) return;
  if (boardArrangeInFlight) return;
  if (magnetEditor || connectionEditor) return;
  if (blockEditsDuringAccountSync()) return;

  const wasSelected = selectedThoughtId === thought.id;
  const startedOnText = Boolean(event.target.closest('.thought-text'));
  if (!isCanvasSpace(activeSpaceId)) selectThought(thought);
  event.preventDefault();

  const nextDragOffset = isCanvasSpace(activeSpaceId)
    ? (() => {
      const pointer = pointerToCanvasWorld(event);
      return {
        x: pointer.x - thought.x,
        y: pointer.y - thought.y,
      };
    })()
    : (() => {
      const bounds = thought.element.getBoundingClientRect();
      return {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      };
    })();

  dragCandidate = {
    thought,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    startedOnText,
    wasSelected,
    dragOffset: nextDragOffset,
  };
  thought.element.setPointerCapture(event.pointerId);

  if (event.pointerType === 'touch') {
    thought.element.focus({ preventScroll: true });
  }
}

function activateDrag(candidate) {
  draggedThought = candidate.thought;
  dragCandidate = null;
  dragOffset = candidate.dragOffset;

  const draggingSelectedCard = Boolean(
    hasBoardSelectionSession()
    && boardSelection.selectedIds.has(draggedThought.id),
  );
  if (draggingSelectedCard || usesBoardSelectionTool()) {
    if (!draggingSelectedCard) {
      boardSelection = setBoardSelectionSessionIds(
        boardSelection,
        [draggedThought.id],
      );
    }
    boardSelectionDrag = {
      pointerId: candidate.pointerId,
      startPointer: clientPointToCanvasWorld(candidate.startX, candidate.startY),
      origins: captureBoardSelectionOrigins(
        getBoardThoughts(),
        boardSelection.selectedIds,
      ),
    };
    renderBoardSelectionUi();
    return;
  }

  if (isCanvasSpace(activeSpaceId)) {
    measureThought(draggedThought);
  }

  if (isFlowSpace(activeSpaceId)) {
    magnetPhysics.beginDrag(draggedThought.id);
  }

  draggedThought.element.classList.add('is-dragging');
  draggedThought.element.style.zIndex = String(topZIndex() + 1);
}

function moveDrag(event) {
  if (!draggedThought && dragCandidate) {
    if (event.pointerId !== dragCandidate.pointerId) return;

    const distance = Math.hypot(
      event.clientX - dragCandidate.startX,
      event.clientY - dragCandidate.startY,
    );

    if (distance < DRAG_THRESHOLD_PX) return;
    activateDrag(dragCandidate);
  }

  if (!draggedThought) return;

  if (boardSelectionDrag) {
    if (event.pointerId !== boardSelectionDrag.pointerId) return;
    const pointer = pointerToCanvasWorld(event);
    const positions = translateBoardSelectionOrigins(
      boardSelectionDrag.origins,
      {
        x: pointer.x - boardSelectionDrag.startPointer.x,
        y: pointer.y - boardSelectionDrag.startPointer.y,
      },
    );
    positions.forEach(({ id, x, y }) => {
      const thought = getThoughtById(id);
      if (!thought) return;
      thought.x = x;
      thought.y = y;
      thought.rotation = 0;
    });
    boardRenderScheduler.request({
      cards: positions.map(({ id }) => id),
      connections: true,
      minimap: true,
    });
    return;
  }

  if (isCanvasSpace(activeSpaceId)) {
    const pointer = pointerToCanvasWorld(event);
    // A manual Board drop is authoritative. Automatic insertion and Arrange
    // still avoid collisions, but dragging never snaps away from the pointer.
    const position = getManualBoardDragPosition(pointer, dragOffset);
    draggedThought.x = position.x;
    draggedThought.y = position.y;
    draggedThought.rotation = 0;
    boardRenderScheduler.request({
      cards: [draggedThought.id],
      connections: true,
      minimap: true,
    });
    return;
  }

  const bounds = canvas.getBoundingClientRect();
  const maxX = Math.max(0, bounds.width - draggedThought.width);
  const maxY = Math.max(
    0,
    bounds.height - RESERVED_BOTTOM_SPACE - draggedThought.height,
  );
  const x = Math.min(
    Math.max(0, event.clientX - bounds.left - dragOffset.x),
    maxX,
  );
  const y = Math.min(
    Math.max(0, event.clientY - bounds.top - dragOffset.y),
    maxY,
  );
  magnetPhysics.moveDraggedThought(draggedThought.id, x, y, event.timeStamp);
  renderThought(draggedThought);
}

function stopDrag(event, { cancelled = !event } = {}) {
  if (
    dragCandidate
    && (!event || event.pointerId === dragCandidate.pointerId)
  ) {
    const candidate = dragCandidate;
    dragCandidate = null;

    if (!draggedThought && !cancelled) {
      if (usesBoardSelectionTool()) {
        toggleBoardThoughtSelection(candidate.thought);
        candidate.thought.element.focus({ preventScroll: true });
      } else {
        if (isCanvasSpace(activeSpaceId)) selectThought(candidate.thought);
        if (candidate.startedOnText && candidate.wasSelected) {
          startThoughtTextEditing(candidate.thought);
        } else {
          candidate.thought.element.focus({ preventScroll: true });
        }
      }
    }
  }

  if (!draggedThought) return;
  const thought = draggedThought;
  thought.element.classList.remove('is-dragging');

  if (boardSelectionDrag) {
    const drag = boardSelectionDrag;
    const movedThoughts = [...drag.origins.keys()]
      .map(getThoughtById)
      .filter(Boolean);

    if (cancelled) {
      drag.origins.forEach((origin, thoughtId) => {
        const movedThought = getThoughtById(thoughtId);
        if (!movedThought) return;
        movedThought.x = origin.x;
        movedThought.y = origin.y;
      });
    } else {
      if (boardActionUndoKind === 'arrange') hideBoardActionMessage();
      movedThoughts.forEach(updateCanvasPlacement);
      saveThoughts();
      if (isCloudMode()) {
        movedThoughts.forEach((movedThought) => {
          enqueueThoughtMetaPatch(movedThought, ['canvas']);
        });
      }
    }

    boardSelectionDrag = null;
    draggedThought = null;
    renderBoardSelectionUi();
    boardRenderScheduler.request({
      cards: movedThoughts.map(({ id }) => id),
      connections: true,
      minimap: true,
    });
    if (!cancelled) {
      announce(`Moved ${movedThoughts.length} ${movedThoughts.length === 1 ? 'card' : 'cards'}.`);
    }
    return;
  }

  if (isCanvasSpace(activeSpaceId)) {
    if (boardActionUndoKind === 'arrange') hideBoardActionMessage();
    updateCanvasPlacement(thought);
    draggedThought = null;
    saveThoughts();
    if (isCloudMode()) enqueueThoughtMetaPatch(thought, ['canvas']);
    return;
  }

  magnetPhysics.endDrag(thought.id);
  if (thought.pinned) {
    updatePinnedLayoutMeta(thought);
    if (isCloudMode()) enqueueThoughtMetaPatch(thought, ['layout']);
  }
  draggedThought = null;
  scheduleSave();
}

function renderBoardSelectionMarquee(rectangle) {
  if (!rectangle) {
    boardSelectionMarqueeElement.hidden = true;
    return;
  }
  boardSelectionMarqueeElement.hidden = false;
  boardSelectionMarqueeElement.style.left = `${rectangle.left}px`;
  boardSelectionMarqueeElement.style.top = `${rectangle.top}px`;
  boardSelectionMarqueeElement.style.width = `${rectangle.right - rectangle.left}px`;
  boardSelectionMarqueeElement.style.height = `${rectangle.bottom - rectangle.top}px`;
}

function getBoardPointerThoughtId(event) {
  if (!(event.target instanceof Element)) return null;
  return event.target.closest('.thought-card')?.dataset.thoughtId || null;
}

function isBoardSelectionInteractiveTarget(event) {
  return event.target instanceof Element
    && Boolean(event.target.closest('button, input, textarea, select, a'));
}

function activateBoardSelectionMarquee() {
  if (!boardSelectionGesture) return false;
  const tool = boardSelectionGesture.intent === BoardSelectionGestureIntent.TOOL
    ? BoardSelectionTool.SELECT
    : BoardSelectionTool.DEFAULT;
  if (!ensureBoardSelection({ tool })) return false;

  const activated = activateBoardSelectionGesture(
    boardSelectionGesture,
    boardSelection.selectedIds,
  );
  if (!activated) return false;

  boardSelectionGesture = activated.gesture;
  boardSelection = setBoardSelectionSessionIds(
    boardSelection,
    activated.selectedIds,
  );
  renderBoardSelectionMarquee(boardSelectionRectangle(
    boardSelectionGesture.startWorld,
    boardSelectionGesture.startWorld,
  ));
  renderBoardSelectionUi();
  return true;
}

function beginBoardSelectionGesture(event) {
  if (!isCanvasSpace(activeSpaceId)) return false;
  if (isBoardSelectionInteractiveTarget(event)) return false;

  const cardId = getBoardPointerThoughtId(event);
  const intent = resolveBoardSelectionGestureIntent({
    button: event.button,
    pointerType: event.pointerType,
    toolActive: usesBoardSelectionTool(),
    cardId,
    spacePressed: boardSpacePressed,
    toggleModifier: event.ctrlKey || event.metaKey,
  });
  if (!intent) return false;

  boardSelectionGesture = createBoardSelectionGesture({
    pointerId: event.pointerId,
    intent,
    startClient: { x: event.clientX, y: event.clientY },
    startWorld: pointerToCanvasWorld(event),
    cardId,
    additive: event.shiftKey || event.ctrlKey || event.metaKey,
  });
  if (!boardSelectionGesture) return false;

  boardViewport.setPointerCapture(event.pointerId);
  if (
    intent === BoardSelectionGestureIntent.TOOL
    && !activateBoardSelectionMarquee()
  ) {
    boardSelectionGesture = null;
    return false;
  }

  event.preventDefault();
  return true;
}

function moveBoardSelectionGesture(event) {
  if (
    !boardSelectionGesture
    || event.pointerId !== boardSelectionGesture.pointerId
  ) return false;

  if (boardSelectionGesture.phase === BoardSelectionGesturePhase.PENDING) {
    const passedThreshold = boardSelectionGesturePassedThreshold(
      boardSelectionGesture,
      { x: event.clientX, y: event.clientY },
      DRAG_THRESHOLD_PX,
    );
    if (!passedThreshold) return true;
    if (!boardSelectionGestureCanBecomeMarquee(boardSelectionGesture)) {
      boardSelectionGesture = null;
      renderBoardSelectionMarquee(null);
      return false;
    }
    if (!activateBoardSelectionMarquee()) {
      boardSelectionGesture = null;
      renderBoardSelectionMarquee(null);
      return true;
    }
  }

  if (!boardSelection || !boardSelectionGesture.baseIds) return true;
  const rectangle = boardSelectionRectangle(
    boardSelectionGesture.startWorld,
    pointerToCanvasWorld(event),
  );
  const intersectingIds = selectBoardCardsInRectangle(
    getBoardSelectionCards(),
    rectangle,
  );
  boardSelection = setBoardSelectionSessionIds(boardSelection, [
    ...boardSelectionGesture.baseIds,
    ...intersectingIds,
  ]);
  selectionCount.textContent = `${boardSelection.selectedIds.size} selected`;
  selectionCancel.hidden = boardSelection.selectedIds.size === 0;
  renderBoardSelectionMarquee(rectangle);
  return true;
}

function finishBoardSelectionGesture(event, { cancelled = false } = {}) {
  if (
    !boardSelectionGesture
    || (event && event.pointerId !== boardSelectionGesture.pointerId)
  ) return false;

  const gesture = boardSelectionGesture;
  boardSelectionGesture = null;
  renderBoardSelectionMarquee(null);

  if (cancelled) {
    if (gesture.previousIds && boardSelection) {
      boardSelection = setBoardSelectionSessionIds(
        boardSelection,
        gesture.previousIds,
      );
      if (!usesBoardSelectionTool() && boardSelection.selectedIds.size === 0) {
        closeBoardSelection({ announceMessage: null });
      } else {
        renderBoardSelectionUi();
      }
    }
    return true;
  }

  if (gesture.phase === BoardSelectionGesturePhase.PENDING) {
    if (
      !gesture.cardId
      || !ensureBoardSelection({ tool: BoardSelectionTool.DEFAULT })
    ) return true;
    toggleBoardThoughtSelection(getThoughtById(gesture.cardId));
    return true;
  }

  if (boardSelection && !usesBoardSelectionTool() && boardSelection.selectedIds.size === 0) {
    closeBoardSelection({ announceMessage: null });
    return true;
  }

  renderBoardSelectionUi();
  if (boardSelection) {
    const count = boardSelection.selectedIds.size;
    announce(`${count} ${count === 1 ? 'card' : 'cards'} selected.`);
  }
  return true;
}

function beginCanvasPointerInteraction(event) {
  if (beginBoardSelectionGesture(event)) return;
  beginCanvasPan(event);
}

function beginCanvasPan(event) {
  if (!isCanvasSpace(activeSpaceId)) return;
  if (
    event.button !== 0
    || event.target.closest('.thought-card, button, input, textarea, a')
  ) return;

  canvasPan = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    cameraX: canvasCamera.x,
    cameraY: canvasCamera.y,
  };
  boardViewport.setPointerCapture(event.pointerId);
  boardViewport.classList.add('is-panning');
}

function moveCanvasPan(event) {
  if (!canvasPan || event.pointerId !== canvasPan.pointerId) return false;

  canvasCamera.x = canvasPan.cameraX + event.clientX - canvasPan.startX;
  canvasCamera.y = canvasPan.cameraY + event.clientY - canvasPan.startY;
  renderCanvasCamera();
  return true;
}

function stopCanvasPan(event) {
  if (!canvasPan || (event && event.pointerId !== canvasPan.pointerId)) return;
  canvasPan = null;
  boardViewport.classList.remove('is-panning');
  saveCanvasCamera();
}

function setCanvasScale(nextScale, clientX, clientY, { persist = true } = {}) {
  if (!isCanvasSpace(activeSpaceId)) return;

  const scale = Math.min(MAX_CANVAS_SCALE, Math.max(MIN_CANVAS_SCALE, nextScale));
  if (scale === canvasCamera.scale) return;

  const bounds = boardViewport.getBoundingClientRect();
  canvasCamera = zoomBoardCameraAtClientPoint(
    canvasCamera,
    scale,
    { x: clientX, y: clientY },
    bounds,
  );
  renderCanvasCamera();
  if (persist) saveCanvasCamera();
}

function animateCanvasScale(targetScale, clientX, clientY) {
  if (!isCanvasSpace(activeSpaceId)) return;
  if (canvasScaleAnimationId) cancelAnimationFrame(canvasScaleAnimationId);

  const startScale = canvasCamera.scale;
  const finalScale = Math.min(
    MAX_CANVAS_SCALE,
    Math.max(MIN_CANVAS_SCALE, targetScale),
  );
  const startedAt = performance.now();
  const duration = 150;

  function frame(now) {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - (1 - progress) ** 3;
    const scale = startScale + (finalScale - startScale) * eased;

    setCanvasScale(scale, clientX, clientY, {
      persist: progress === 1,
    });

    if (progress < 1) {
      canvasScaleAnimationId = requestAnimationFrame(frame);
    } else {
      canvasScaleAnimationId = null;
    }
  }

  canvasScaleAnimationId = requestAnimationFrame(frame);
}

function handleCanvasWheel(event) {
  if (!isCanvasSpace(activeSpaceId) || !event.ctrlKey) return;
  event.preventDefault();
  if (canvasScaleAnimationId) {
    cancelAnimationFrame(canvasScaleAnimationId);
    canvasScaleAnimationId = null;
  }
  const nextScale = canvasCamera.scale * Math.exp(-event.deltaY * 0.0015);
  setCanvasScale(nextScale, event.clientX, event.clientY);
}

function topZIndex() {
  return getMountedThoughts().reduce(
    (maximum, thought) => Math.max(
      maximum,
      Number(thought.element.style.zIndex) || 1,
    ),
    1,
  );
}

function constrainThought(thought) {
  const bounds = canvas.getBoundingClientRect();
  const maxX = Math.max(0, bounds.width - thought.width);
  const maxY = Math.max(0, bounds.height - RESERVED_BOTTOM_SPACE - thought.height);
  thought.x = Math.min(Math.max(0, thought.x), maxX);
  thought.y = Math.min(Math.max(0, thought.y), maxY);
}

function startThoughtTextEditing(thought, { kind, origin = 'space' } = {}) {
  if (boardSelection || magnetEditor || connectionEditor) {
    announce('Finish the current editing mode first.');
    return;
  }
  if (blockEditsDuringAccountSync() || thoughtEditor.isOpen()) return;
  if (draggedThought) stopDrag();

  knowledgeKindPicker.close();
  if (origin !== 'connection-map') selectThought(thought);
  const draft = createThoughtDraft(thought, { kind });
  renderKnowledgeKindTrigger(
    thoughtFocusKind,
    draft.kind,
    { resolved: draft.resolved },
  );
  thoughtEditor.open({
    thoughtId: thought.id,
    origin,
    draft,
  });
}

function renderThought(thought) {
  if (!thought.element) return;
  const canvasThought = isCanvasSpace(activeSpaceId);
  const textElement = thought.element.querySelector('.thought-text');
  const resourceLinks = thought.element.querySelector('[data-thought-resource-links]');
  const presentation = getThoughtPresentation(thought);
  textElement.textContent = getThoughtCardPreviewText(
    presentation.primaryText,
  );
  renderWebResourceLinks(resourceLinks, presentation.resources, { maxVisible: 1 });

  thought.element.classList.toggle('is-pinned', thought.pinned);
  thought.element.classList.toggle('is-canvas-card', canvasThought);
  thought.element.classList.toggle('is-selected', selectedThoughtId === thought.id);
  renderBoardThoughtSelectionState(thought);
  const cardActionButton = thought.element.querySelector('.delete-button');
  const cardAction = canvasThought ? 'remove-board' : 'delete';
  if (cardActionButton.dataset.action !== cardAction) {
    const label = canvasThought ? 'Remove from this Board' : 'Delete thought';
    cardActionButton.dataset.action = cardAction;
    cardActionButton.title = label;
    cardActionButton.setAttribute('aria-label', label);
    cardActionButton.querySelector('path').setAttribute(
      'd',
      canvasThought ? 'M5 12h14' : 'M6 18 18 6M6 6l12 12',
    );
  }
  const kind = getThoughtKnowledgeKind(thought);
  const resolved = isThoughtResolved(thought);
  const kindButton = thought.element.querySelector('.thought-kind-button');
  thought.element.dataset.resolved = String(resolved);
  if (
    thought.element.dataset.knowledgeKind !== kind
    || kindButton.dataset.resolved !== String(resolved)
  ) {
    thought.element.dataset.knowledgeKind = kind;
    renderKnowledgeKindTrigger(kindButton, kind, { resolved });
  }
  thought.element.style.transform = `translate3d(${thought.x}px, ${thought.y}px, 0) rotate(${canvasThought ? 0 : thought.rotation}deg)`;
  const pinButton = thought.element.querySelector('.pin-button');
  pinButton.hidden = canvasThought;
  pinButton.title = thought.pinned ? 'Unpin thought' : 'Pin thought';
  pinButton.setAttribute('aria-label', pinButton.title);
  const anchorButton = thought.element.querySelector('.anchor-button');
  const anchored = hasAnchor(thought);
  anchorButton.hidden = !canvasThought;
  anchorButton.classList.toggle('is-active', anchored);
  anchorButton.setAttribute('aria-pressed', String(anchored));
  anchorButton.title = anchored ? 'Remove from anchors' : 'Add to anchors';
  anchorButton.setAttribute('aria-label', anchorButton.title);
  thought.element.classList.toggle('is-anchored', canvasThought && anchored);
  renderMagnetThoughtState(thought);
  renderConnectionThoughtState(thought);
}

function historyGroup(createdAt) {
  const date = validCreatedAt(createdAt);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const thoughtDay = new Date(date);
  thoughtDay.setHours(0, 0, 0, 0);
  const daysAgo = Math.round((today - thoughtDay) / 86_400_000);

  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo > 1 && daysAgo < 7) return 'Previous 7 Days';

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatHistoryDate(createdAt) {
  const date = validCreatedAt(createdAt);
  const group = historyGroup(date);
  const options = group === 'Today' || group === 'Yesterday'
    ? { hour: 'numeric', minute: '2-digit' }
    : {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    };

  return new Intl.DateTimeFormat(undefined, options).format(date);
}

function focusCanvasThought(thought, message = 'Thought shown on Board.') {
  applyCanvasPlacement(thought);
  const bounds = canvas.getBoundingClientRect();
  const usable = getBoardUsableRect();
  canvasCamera.x = (
    (usable.left + usable.right) / 2
    - bounds.left
    - (thought.x + thought.width / 2) * canvasCamera.scale
  );
  canvasCamera.y = (
    (usable.top + usable.bottom) / 2
    - bounds.top
    - (thought.y + thought.height / 2) * canvasCamera.scale
  );
  renderCanvasCamera();
  saveCanvasCamera();
  showThought(thought);
  renderThought(thought);
  rebuildConnectionLayer();
  thought.element.focus({ preventScroll: true });
  thought.element.classList.add('is-history-focused');
  window.setTimeout(() => thought.element.classList.remove('is-history-focused'), 900);
  announce(message);
}

function addOrFocusThoughtOnCanvas(thought) {
  const existingPlacement = getCanvasPlacement(thought, activeSpaceId);

  if (existingPlacement) {
    focusCanvasThought(thought, 'Thought shown on Board.');
    return;
  }

  const displacedBoardThoughts = placeThoughtInVisibleCanvas(thought);
  saveThoughts();
  if (isCloudMode()) {
    enqueueThoughtMetaPatch(thought, ['canvas']);
    displacedBoardThoughts.forEach((displacedThought) => (
      enqueueThoughtMetaPatch(displacedThought, ['canvas'])
    ));
  }

  rebuildConnectionLayer();
  updateUi();
  thought.element.focus({ preventScroll: true });
  announce('Thought added to Board.');
}

function addThoughtsToBoardNear(sourceId, requestedIds) {
  if (
    !isCanvasSpace(activeSpaceId)
    || boardArrangeInFlight
    || connectionEditor
    || magnetEditor
  ) return [];
  if (blockEditsDuringAccountSync()) return [];
  if (auth && serverThoughtsNextCursor) {
    announce('Wait until connected thoughts finish loading.');
    return [];
  }

  const source = getThoughtById(sourceId);
  const sourcePlacement = source && getCanvasPlacement(source, activeSpaceId);
  if (!sourcePlacement) return [];

  const boardThoughts = getBoardThoughts();
  const boardIds = new Set(boardThoughts.map(({ id }) => id));
  const connectionIndex = buildConnectionIndex(thoughts);
  const missingIds = new Set(
    getMissingBoardConnectionIds(sourceId, connectionIndex, boardIds),
  );
  const targetIds = [...new Set(requestedIds)].filter((id) => missingIds.has(id));
  if (!targetIds.length) {
    renderBoardExpansionControls();
    refreshBoardConnectionsPopover();
    return [];
  }

  const obstacles = boardThoughts.map((thought) => ({
    id: thought.id,
    ...getCanvasPlacement(thought, activeSpaceId),
    width: boardGeometry.cardWidth,
    height: boardGeometry.cardHeight,
  }));
  const visibleBounds = clientRectToBoardWorldBounds(
    getCanvasSpawnSafeArea(),
    canvas.getBoundingClientRect(),
    canvasCamera,
  );
  const placements = planBoardConnectionExpansion({
    source: sourcePlacement,
    missingIds: targetIds,
    obstacles,
    geometry: boardGeometry,
    visibleBounds,
  });

  const addedThoughts = placements.map(({ id, x, y }) => {
    const thought = getThoughtById(id);
    if (!thought) return null;
    thought.meta = withCanvasPlacement(thought.meta, activeSpaceId, { x, y });
    applyCanvasPlacement(thought);
    syncThoughtElementVisibility(thought);
    renderThought(thought);
    return thought;
  }).filter(Boolean);

  saveThoughts();
  if (isCloudMode()) {
    addedThoughts.forEach((thought) => enqueueThoughtMetaPatch(thought, ['canvas']));
  }
  rebuildConnectionLayer();
  updateUi();
  return addedThoughts;
}

function addOneConnectedThoughtToBoard(sourceId, targetId) {
  const addedThoughts = addThoughtsToBoardNear(sourceId, [targetId]);
  if (addedThoughts.length) announce('Connected thought added to Board.');
}

function addAllConnectedThoughtsToBoard(sourceId) {
  const targetIds = getMissingBoardConnectionItems(sourceId).map(({ id }) => id);
  const addedThoughts = addThoughtsToBoardNear(sourceId, targetIds);
  boardConnectionsPopover.close();
  if (!addedThoughts.length) return;
  announce(`${addedThoughts.length} connected ${addedThoughts.length === 1 ? 'thought' : 'thoughts'} added to Board.`);
}

async function navigateToSpatialThought(
  thoughtId,
  { focus = true, remember = true } = {},
) {
  if (!isSpatialSpace(activeSpaceId)) return false;

  const requestId = ++spatialNavigationRequestId;
  const view = spatialView || await ensureSpatialView();
  if (
    requestId !== spatialNavigationRequestId
    || !isSpatialSpace(activeSpaceId)
    || !view
  ) return false;

  const thought = getThoughtById(thoughtId);
  if (
    !thought
    || thought.element?.classList.contains('is-removing')
  ) return false;
  let scopeChanged = false;
  if (
    spatialScope.mode === SpatialScopeMode.CONTEXT
    && !isThoughtInSpatialScope(thoughtId)
  ) {
    scopeChanged = showSpatialContext(thoughtId);
  }
  if (!view.getThoughtPosition(thoughtId)) refreshSpatialGraph();
  if (!view.getThoughtPosition(thoughtId)) return false;

  if (remember && !scopeChanged && !connectionEditor && !magnetEditor) {
    spatialNavigationHistory.record({
      thoughtId: selectedThoughtId,
      camera: view.getCameraState({ settled: true }),
    }, thoughtId);
  }

  selectThought(thought);
  if (focus) view.focusThought(thoughtId);
  announce(focus ? 'Thought focused in Spatial.' : 'Thought selected in Spatial.');
  return true;
}

function canReturnToSpatialThought(thoughtId) {
  const thought = getThoughtById(thoughtId);
  return Boolean(
    thoughtId !== selectedThoughtId
    && thought
    && !thought.element?.classList.contains('is-removing')
    && spatialView?.getThoughtPosition(thoughtId),
  );
}

function canNavigateSpatialBack() {
  return Boolean(
    isSpatialSpace(activeSpaceId)
    && spatialView
    && !connectionEditor
    && !magnetEditor
    && !thoughtEditor.isOpen()
    && spatialNavigationHistory.peek(canReturnToSpatialThought),
  );
}

function navigateSpatialBack() {
  if (!canNavigateSpatialBack()) return false;
  const entry = spatialNavigationHistory.peek(canReturnToSpatialThought);
  if (!spatialView.restoreCameraState(entry.camera)) return false;

  ++spatialNavigationRequestId;
  spatialNavigationHistory.pop(canReturnToSpatialThought);
  selectThought(getThoughtById(entry.thoughtId));
  announce('Returned to previous thought.');
  return true;
}

function clearSpatialNavigationHistory() {
  ++spatialNavigationRequestId;
  spatialNavigationHistory.clear();
  spatialBackButton.disabled = true;
}

async function focusThoughtInActiveSpace(thought) {
  if (isSpatialSpace(activeSpaceId)) {
    await navigateToSpatialThought(thought.id, { focus: true });
    return;
  }

  if (isCanvasSpace(activeSpaceId)) {
    addOrFocusThoughtOnCanvas(thought);
    return;
  }

  if (thought.pinned && getThoughtSpaceId(thought) !== activeSpaceId) {
    navigateToSpace(getThoughtSpaceId(thought));
  }

  const component = getMagnetComponent(thought);
  const members = getMagnetComponentMembers(component);
  showThought(thought);
  members.forEach(measureThought);

  if (!isMagnetComponentPinned(component)) {
    const bounds = getPlayfieldBounds();
    const targetX = Math.max(0, (bounds.width - thought.width) / 2);
    const targetY = Math.max(0, (bounds.height - thought.height) / 2);
    shiftMagnetComponent(component, targetX - thought.x, targetY - thought.y);
    const vx = randomVelocity();
    const vy = randomVelocity();
    magnetPhysics.setComponentVelocity(component.id, vx, vy);
    getVisibilityState(component).status = 'visible';
  }

  thought.element.style.zIndex = String(topZIndex() + 1);
  if (members.length === 1) constrainThought(thought);
  members.forEach(renderThought);
  thought.element.classList.add('is-history-focused');
  window.setTimeout(() => thought.element.classList.remove('is-history-focused'), 900);
  announce('Thought shown on the board.');
}

async function focusThoughtFromHistory(thought) {
  const modal = historyDialog.dataset.presentation === 'modal';
  if (modal) historyPanel.close();
  await focusThoughtInActiveSpace(thought);
  if (!modal && historyDialog.open) renderHistory();
}

async function focusThoughtFromAnchors(thought) {
  anchorsPanel.close();
  await focusThoughtInActiveSpace(thought);
}

function canAutoLoadHistory() {
  return shouldObserveHistoryPagination({
    authenticated: Boolean(auth),
    dialogOpen: historyDialog.open,
    hasMore: historyHasMore,
    loading: historyLoading,
    hasLoadedResults: historyThoughtIds.length > 0,
    error: historyLoadError,
  });
}

function renderHistoryPagination() {
  historyPaginationObserver?.unobserve(historyPagination);

  const state = getHistoryPaginationState({
    authenticated: Boolean(auth),
    hasMore: historyHasMore,
    loading: historyLoading,
    hasLoadedResults: historyThoughtIds.length > 0,
    error: historyLoadError,
  });
  const showLoadingIndicator = state === HistoryPaginationState.LOADING;
  const showError = state === HistoryPaginationState.ERROR;

  historyPagination.hidden = state === HistoryPaginationState.HIDDEN;
  historyPagination.classList.toggle('is-loading', showLoadingIndicator);
  historyPagination.classList.toggle('is-error', showError);
  historyPaginationSpinner.hidden = !showLoadingIndicator;
  historyPaginationRetry.hidden = !showError;

  if (showLoadingIndicator) {
    historyPaginationStatus.textContent = 'Loading more thoughts.';
  } else if (showError) {
    historyPaginationStatus.textContent = 'Could not load more thoughts.';
  } else {
    historyPaginationStatus.textContent = '';
  }

  if (canAutoLoadHistory()) {
    historyPaginationObserver?.observe(historyPagination);
  }
}

historyPaginationObserver = new IntersectionObserver(
  ([entry]) => {
    if (!entry?.isIntersecting || !canAutoLoadHistory()) return;
    historyPaginationObserver.unobserve(historyPagination);
    void loadHistoryPage();
  },
  {
    root: historyScroll,
    rootMargin: '0px 0px 240px 0px',
    threshold: 0,
  },
);

function getLocalHistoryMatches() {
  const query = historySearch.value;

  return [...thoughts]
    .filter((thought) => (
      matchesHistoryFilters(thought, historyFilters)
      && matchesThoughtSearch(getThoughtSearchText(thought), query)
    ))
    .sort((first, second) => (
      validCreatedAt(second.createdAt) - validCreatedAt(first.createdAt)
    ));
}

function getHistoryThoughts() {
  if (!auth) return getLocalHistoryMatches();

  return historyThoughtIds
    .map(getThoughtById)
    .filter((thought) => (
      thought
      && matchesHistoryFilters(thought, historyFilters)
      && matchesThoughtSearch(
        getThoughtSearchText(thought),
        historySearch.value,
      )
    ));
}

async function loadHistoryPage({ reset = false } = {}) {
  if (!auth) {
    renderHistory();
    return true;
  }

  if (historyLoading && !reset) return false;

  const requestId = ++historyRequestId;
  historyLoading = true;
  historyLoadError = false;
  renderHistory();

  try {
    const page = await requestThoughtListPage({
      limit: HISTORY_PAGE_SIZE,
      cursor: reset ? null : historyNextCursor,
      query: historySearch.value,
      knowledgeKinds: historyFilters.kinds,
      anchored: historyFilters.anchored ? true : null,
      resolved: historyFilters.resolved ? true : null,
    });

    if (requestId !== historyRequestId) return false;

    const merged = mergeServerThoughts(page.results);
    if (reset) historyThoughtIds = [];

    const knownIds = new Set(historyThoughtIds);
    merged.forEach((thought) => {
      if (!knownIds.has(thought.id)) {
        historyThoughtIds.push(thought.id);
        knownIds.add(thought.id);
      }
    });

    historyNextCursor = page.nextCursor;
    historyHasMore = page.hasMore;
    historyHasLoaded = true;
    historyNeedsRefresh = false;
    renderHistory();
    return true;
  } catch (error) {
    if (requestId === historyRequestId) {
      historyLoadError = true;
      announce(`Could not load history: ${error.message}`);
    }
    return false;
  } finally {
    if (requestId === historyRequestId) {
      historyLoading = false;
      renderHistory();
    }
  }
}

function scheduleHistorySearch() {
  window.clearTimeout(historySearchTimer);
  historySearchTimer = window.setTimeout(() => {
    void loadHistoryPage({ reset: true });
  }, PANEL_SEARCH_DEBOUNCE_MS);
}

function isThoughtOnActiveBoard(thought) {
  return Boolean(
    isCanvasSpace(activeSpaceId)
    && getCanvasPlacement(thought, activeSpaceId),
  );
}

function addThoughtFromHistory(thought) {
  if (!isCanvasSpace(activeSpaceId) || isThoughtOnActiveBoard(thought)) return;

  window.clearTimeout(historyAddedStateTimer);
  recentlyAddedHistoryThoughtId = thought.id;
  addOrFocusThoughtOnCanvas(thought);

  historyAddedStateTimer = window.setTimeout(() => {
    if (recentlyAddedHistoryThoughtId !== thought.id) return;
    recentlyAddedHistoryThoughtId = null;
    if (historyDialog.open) renderHistory();
  }, 1400);
}

function createHistoryBoardState(thought) {
  if (isThoughtOnActiveBoard(thought)) {
    const state = document.createElement('span');
    state.className = 'history-board-state is-added';
    state.setAttribute('aria-label', 'Already on this Board');
    state.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m5 12 4 4L19 6"></path>
      </svg>
    `;
    return state;
  }

  const button = createBoardPlacementActionButton({ thoughtText: thought.text });
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    addThoughtFromHistory(thought);
  });
  return button;
}

function renderHistory() {
  const matchingThoughts = getHistoryThoughts();
  const isInitialLoading = auth && historyLoading && !matchingThoughts.length;

  historyTextPreview.hide();
  historyList.replaceChildren();
  historyList.setAttribute('aria-busy', String(Boolean(auth && historyLoading)));

  if (isInitialLoading) {
    renderPanelSkeletonRows(historyList, {
      variant: 'history',
      rows: 6,
    });
    renderHistoryPagination();
    return;
  }

  if (!matchingThoughts.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    if (auth || thoughts.length) {
      empty.textContent = 'No matching thoughts.';
    } else {
      empty.textContent = 'No thoughts yet.';
    }
    historyList.append(empty);
    renderHistoryPagination();
    return;
  }

  const groups = new Map();
  matchingThoughts.forEach((thought) => {
    const label = historyGroup(thought.createdAt);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(thought);
  });

  groups.forEach((groupThoughts, label) => {
    const section = document.createElement('section');
    section.className = 'history-group';

    const heading = document.createElement('h3');
    heading.textContent = label;
    section.append(heading);

    const list = document.createElement('ul');
    groupThoughts.forEach((thought) => {
      const presentation = getThoughtPresentation(thought);
      const item = document.createElement('li');
      const row = document.createElement('div');
      const kindButton = document.createElement('button');
      const contentButton = document.createElement('button');
      const text = document.createElement('span');
      const details = document.createElement('span');
      const time = document.createElement('time');
      const kind = getThoughtKnowledgeKind(thought);

      row.className = 'history-item';
      kindButton.type = 'button';
      kindButton.className = 'history-kind-icon history-kind-button';
      kindButton.setAttribute('aria-haspopup', 'listbox');
      kindButton.setAttribute('aria-expanded', 'false');
      renderKnowledgeKindTrigger(kindButton, kind, {
        resolved: isThoughtResolved(thought),
      });
      contentButton.type = 'button';
      contentButton.className = 'history-item-content';
      text.className = 'history-item-text';
      text.textContent = presentation.primaryText;
      details.className = 'history-item-details';
      time.dateTime = validCreatedAt(thought.createdAt).toISOString();
      time.textContent = formatHistoryDate(thought.createdAt);
      details.append(time);

      if (thought.pinned) {
        const pinned = document.createElement('span');
        pinned.className = 'history-pinned';
        pinned.textContent = 'Pinned';
        details.append(pinned);
      }

      if (recentlyAddedHistoryThoughtId === thought.id) {
        const added = document.createElement('span');
        added.className = 'history-added-label';
        added.textContent = 'Added';
        details.append(added);
      }

      kindButton.addEventListener('click', () => {
        openThoughtKnowledgeKindPicker(thought, kindButton);
      });
      kindButton.addEventListener('keydown', (event) => {
        handleKnowledgeKindTriggerKeyDown(
          event,
          () => openThoughtKnowledgeKindPicker(thought, kindButton),
        );
      });
      contentButton.append(text, details);
      contentButton.addEventListener('click', () => void focusThoughtFromHistory(thought));
      if (isCanvasSpace(activeSpaceId)) {
        row.classList.add('has-board-state');
        row.append(kindButton, contentButton, createHistoryBoardState(thought));
      } else {
        row.append(kindButton, contentButton);
      }
      item.append(row);
      list.append(item);
    });

    section.append(list);
    historyList.append(section);
  });
  renderHistoryPagination();
}

function getAnchoredThoughts() {
  return thoughts
    .filter(hasAnchor)
    .sort((first, second) => {
      const firstTime = getAnchor(first)?.createdAt || 0;
      const secondTime = getAnchor(second)?.createdAt || 0;
      return secondTime - firstTime;
    });
}

function renderAnchors() {
  const anchoredThoughts = getAnchoredThoughts();
  anchorsList.replaceChildren();

  if (!anchoredThoughts.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'No anchors yet.';
    anchorsList.append(empty);
    return;
  }

  const section = document.createElement('section');
  const list = document.createElement('ul');
  section.className = 'history-group';

  anchoredThoughts.forEach((thought) => {
    const presentation = getThoughtPresentation(thought);
    const item = document.createElement('li');
    const row = document.createElement('div');
    const kindIcon = document.createElement('span');
    const contentButton = document.createElement('button');
    const text = document.createElement('span');
    const removeButton = document.createElement('button');

    row.className = 'history-item anchor-item';
    kindIcon.className = 'history-kind-icon anchor-kind-icon';
    renderKnowledgeKindTrigger(kindIcon, getThoughtKnowledgeKind(thought), {
      resolved: isThoughtResolved(thought),
    });

    contentButton.type = 'button';
    contentButton.className = 'history-item-content';
    contentButton.addEventListener('click', () => {
      void focusThoughtFromAnchors(thought);
    });

    text.className = 'history-item-text';
    text.textContent = presentation.primaryText;
    contentButton.append(text);

    removeButton.type = 'button';
    removeButton.className = 'anchor-remove';
    removeButton.setAttribute('aria-label', 'Remove anchor');
    removeButton.addEventListener('click', () => toggleThoughtAnchor(thought));

    row.append(kindIcon, contentButton, removeButton);
    item.append(row);
    list.append(item);
  });

  section.append(list);
  anchorsList.append(section);
}

function openAnchors() {
  if (!supportsAnchors()) return;
  if (magnetEditor) closeMagnetEditor({ restoreMotion: true });
  if (connectionEditor) closeConnectionEditor();
  stopDrag();
  knowledgeKindPicker.close();
  renderAnchors();
  anchorsPanel.open();
}

function openHistory() {
  knowledgeKindPicker.close();
  historyFilterControls.render(historyFilters);
  renderHistory();
  updateManualRefreshControls();

  const presentation = historyPanel.open();
  historyEdgeNavigation.sync({ historyOpen: true, presentation });
  renderHistoryPagination();
  if (presentation === 'palette' || !historyHasLoaded) {
    historySearch.focus({ preventScroll: true });
  }
  if (auth && (!historyHasLoaded || historyNeedsRefresh)) {
    void loadHistoryPage({ reset: true });
  }
}

function createSpaceLabel(space, { editable = false } = {}) {
  const label = document.createElement(editable ? 'button' : 'span');
  const text = document.createElement('span');
  label.className = 'space-tile-label';
  text.className = 'space-tile-label-text';
  text.textContent = space.label;

  if (editable) {
    label.type = 'button';
    label.classList.add('is-editable');
    label.dataset.boardTitle = space.id;
    label.setAttribute('aria-label', `Rename Board: ${space.label}`);
    label.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      startBoardRename(space.id, { returnFocus: 'title' });
    });
  }

  label.append(text);
  return label;
}

function createBoardTitleEditor(space) {
  const form = document.createElement('form');
  const input = document.createElement('input');

  form.className = 'space-title-form';
  input.className = 'space-title-input';
  input.type = 'text';
  input.value = space.label;
  input.maxLength = 120;
  input.autocomplete = 'off';
  input.dataset.boardTitleInput = space.id;
  input.setAttribute('aria-label', 'Board name');

  form.append(input);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    event.stopPropagation();
    void renameBoard(space.id, input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    cancelBoardRename();
  });
  input.addEventListener('blur', () => {
    if (editingBoardId === space.id && !boardRenameInFlight) {
      if (input.value.trim()) void renameBoard(space.id, input.value);
      else cancelBoardRename({ restoreFocus: false });
    }
  });

  return form;
}

function closeBoardActionsMenus() {
  spacesGrid.querySelectorAll('.space-board-actions-menu:not([hidden])').forEach((menu) => {
    menu.hidden = true;
    menu.previousElementSibling?.setAttribute('aria-expanded', 'false');
  });
}

function createBoardActions(space) {
  const actions = document.createElement('div');
  const trigger = document.createElement('button');
  const menu = document.createElement('div');
  const rename = document.createElement('button');
  const move = document.createElement('button');
  const workspaceList = document.createElement('div');
  const remove = document.createElement('button');
  const board = boards.find(({ id }) => id === space.id);

  actions.className = 'space-board-actions';
  trigger.type = 'button';
  trigger.className = 'icon-button space-board-actions-trigger';
  trigger.dataset.boardActions = space.id;
  trigger.setAttribute('aria-label', `Board actions for ${space.label}`);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.title = 'Board actions';
  trigger.innerHTML = `
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" focusable="false">
      <circle cx="4.5" cy="10" r="1.4" />
      <circle cx="10" cy="10" r="1.4" />
      <circle cx="15.5" cy="10" r="1.4" />
    </svg>
  `;
  menu.className = 'space-board-actions-menu';
  menu.hidden = true;
  rename.type = 'button';
  rename.textContent = 'Rename';
  move.type = 'button';
  move.textContent = 'Move to Workspace';
  move.setAttribute('aria-expanded', 'false');
  workspaceList.className = 'space-board-workspace-list';
  workspaceList.hidden = true;
  [
    ...workspaces.map(({ id, name }) => ({ id, name })),
    { id: null, name: 'Unsorted' },
  ].forEach((workspace) => {
    const option = document.createElement('button');
    const current = (board?.workspace_id || null) === workspace.id;
    option.type = 'button';
    option.className = 'space-board-workspace-option';
    option.textContent = `${current ? '✓ ' : ''}${workspace.name}`;
    option.disabled = current || catalogMutationInFlight;
    option.addEventListener('click', () => {
      void moveBoardToWorkspace(space.id, workspace.id);
    });
    workspaceList.append(option);
  });
  remove.type = 'button';
  remove.className = 'is-destructive';
  remove.textContent = 'Delete Board';
  remove.disabled = boards.length <= 1;
  if (remove.disabled) remove.title = 'Keep at least one Board';

  trigger.addEventListener('click', () => {
    const shouldOpen = menu.hidden;
    closeBoardActionsMenus();
    menu.hidden = !shouldOpen;
    trigger.setAttribute('aria-expanded', String(shouldOpen));
    if (shouldOpen) rename.focus();
  });
  rename.addEventListener('click', () => startBoardRename(space.id));
  move.addEventListener('click', () => {
    workspaceList.hidden = !workspaceList.hidden;
    move.setAttribute('aria-expanded', String(!workspaceList.hidden));
    if (!workspaceList.hidden) {
      workspaceList.querySelector('button:not(:disabled)')?.focus();
    }
  });
  remove.addEventListener('click', () => {
    closeBoardActionsMenus();
    openBoardDeleteConfirmation(space.id);
  });
  menu.append(rename, move, workspaceList, remove);
  actions.append(trigger, menu);
  return actions;
}

function createSpacePreviewConnections(previewThoughts, previewLayoutById) {
  const connections = flattenConnections(previewThoughts).filter((connection) => (
    previewLayoutById.has(connection.sourceId)
    && previewLayoutById.has(connection.targetId)
  ));
  if (!connections.length) return null;

  const layer = document.createElementNS(SVG_NAMESPACE, 'svg');
  layer.classList.add('space-preview-connections');
  layer.setAttribute('viewBox', '0 0 100 100');
  layer.setAttribute('preserveAspectRatio', 'none');
  layer.setAttribute('aria-hidden', 'true');

  connections.forEach(({ sourceId, targetId }) => {
    const source = previewLayoutById.get(sourceId);
    const target = previewLayoutById.get(targetId);
    const midpointX = (source.centerX + target.centerX) / 2;
    const path = document.createElementNS(SVG_NAMESPACE, 'path');

    path.setAttribute(
      'd',
      `M ${source.centerX} ${source.centerY} C ${midpointX} ${source.centerY}, ${midpointX} ${target.centerY}, ${target.centerX} ${target.centerY}`,
    );
    layer.append(path);
  });

  return layer;
}

function renderSpacePreview(surface, space, canvasWidth, canvasHeight) {
  const isCanvasPreview = isCanvasSpace(space.id);
  const isSpatialPreview = isSpatialSpace(space.id);
  const isPositionedPreview = isCanvasPreview || isSpatialPreview;
  const scene = document.createElement('span');

  scene.className = 'space-preview-scene';
  surface.append(scene);

  if (isFlowSpace(space.id)) {
    const chrome = document.createElement('span');
    const controls = document.createElement('span');
    const account = document.createElement('span');
    const composer = document.createElement('span');
    chrome.className = 'space-preview-chrome';
    controls.className = 'space-preview-controls';
    controls.append(document.createElement('span'), document.createElement('span'));
    account.className = 'space-preview-account';
    composer.className = 'space-preview-composer';
    chrome.append(controls, account);
    scene.append(chrome, composer);
  }

  const previewThoughts = thoughts.filter((thought) => (
    isCanvasPreview
      ? hasCanvasPlacement(thought, space.id)
      : isSpatialPreview
        ? true
        : thought.pinned && getThoughtSpaceId(thought) === space.id
  )).slice(0, 80);
  const previewPositions = previewThoughts.map((thought, index) => {
    if (isSpatialPreview) {
      const placement = getSpatialPlacement(thought, space.id);
      if (placement) return placement;
      const angle = index * 2.399963;
      const radius = 40 + Math.sqrt(index + 1) * 34;
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
      };
    }
    return getCanvasPlacement(thought, space.id);
  });
  const minCanvasX = Math.min(...previewPositions.map((position) => position?.x ?? 0), 0);
  const maxCanvasX = Math.max(...previewPositions.map((position) => position?.x ?? 0), 1);
  const minCanvasY = Math.min(...previewPositions.map((position) => position?.y ?? 0), 0);
  const maxCanvasY = Math.max(...previewPositions.map((position) => position?.y ?? 0), 1);
  const canvasRangeX = Math.max(1, maxCanvasX - minCanvasX);
  const canvasRangeY = Math.max(1, maxCanvasY - minCanvasY);
  const previewLayouts = previewThoughts.map((thought, index) => {
    const layout = thought.meta?.layout;
    const positionedPlacement = previewPositions[index];
    const x = isPositionedPreview
      ? 0.08 + ((positionedPlacement?.x ?? 0) - minCanvasX) / canvasRangeX * 0.84
      : Number.isFinite(layout?.x) ? layout.x : 0.5;
    const y = isPositionedPreview
      ? 0.08 + ((positionedPlacement?.y ?? 0) - minCanvasY) / canvasRangeY * 0.84
      : Number.isFinite(layout?.y) ? layout.y : 0.5;
    const width = Math.min(
      34,
      Math.max(12, ((thought.width || 180) / canvasWidth) * 100),
    );
    const height = Math.min(
      18,
      Math.max(6, ((thought.height || 64) / canvasHeight) * 100),
    );
    const left = Math.min(1, Math.max(0, x)) * (100 - width);
    const top = Math.min(1, Math.max(0, y)) * (100 - height);

    return {
      thought,
      left,
      top,
      width,
      height,
      centerX: left + width / 2,
      centerY: top + height / 2,
    };
  });
  const previewLayoutById = new Map(
    previewLayouts.map((layout) => [layout.thought.id, layout]),
  );
  const connections = createSpacePreviewConnections(
    previewThoughts,
    previewLayoutById,
  );

  if (connections) scene.append(connections);

  previewLayouts.forEach(({ left, top, width, height }) => {
    const preview = document.createElement('span');

    preview.className = 'space-preview-card';
    preview.style.left = `${left}%`;
    preview.style.top = `${top}%`;
    preview.style.width = `${width}%`;
    preview.style.height = `${height}%`;
    scene.append(preview);
  });

}

function createPlusIcon() {
  const icon = document.createElement('span');
  icon.className = 'space-create-icon';
  icon.innerHTML = `
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M10 4.75v10.5M4.75 10h10.5" />
    </svg>
  `;
  return icon;
}

function createSpaceTile(space, canvasWidth, canvasHeight, { reorderable = false } = {}) {
  const tile = document.createElement('article');
  const openButton = document.createElement('button');
  const surface = document.createElement('span');
  const footer = document.createElement('div');
  const canRenameBoard = (
    Boolean(auth)
    && isCanvasSpace(space.id)
    && boards.some((board) => board.id === space.id)
  );
  const choosingPlacementTarget = Boolean(
    spacesOverviewPurpose === 'board-placement'
    && boardPlacementSession
    && isCanvasSpace(space.id)
  );
  const isSourceBoard = choosingPlacementTarget
    && space.id === boardPlacementSession.sourceBoardId;
  const alreadyPlaced = choosingPlacementTarget
    && boardPlacementSession.thoughtIds.every((thoughtId) => (
      hasCanvasPlacement(getThoughtById(thoughtId), space.id)
    ));
  const targetUnavailable = Boolean(
    isSourceBoard
    || (
      alreadyPlaced
      && boardPlacementSession.operation === BoardPlacementOperation.PLACE
    )
  );
  const placementTargetLabel = (
    boardPlacementSession?.operation === BoardPlacementOperation.MOVE
      ? `Move cards to ${space.label}`
      : `Place cards on ${space.label}`
  );

  tile.className = 'space-tile';
  tile.classList.toggle('is-board', isCanvasSpace(space.id));
  tile.classList.toggle('is-spatial', isSpatialSpace(space.id));
  tile.classList.toggle(
    'is-active',
    space.id === activeSpaceId && !choosingPlacementTarget,
  );
  tile.classList.toggle('is-placement-source', isSourceBoard);
  tile.classList.toggle(
    'is-placement-complete',
    targetUnavailable && !isSourceBoard,
  );
  tile.classList.toggle('is-placement-unavailable', targetUnavailable);
  if (reorderable) {
    tile.dataset.boardReorderId = space.id;
    tile.dataset.boardLabel = space.label;
  }

  openButton.type = 'button';
  openButton.className = 'space-tile-open';
  openButton.dataset.spaceId = space.id;
  if (reorderable) openButton.dataset.boardReorderHandle = '';
  openButton.setAttribute('aria-label', choosingPlacementTarget
    ? targetUnavailable
      ? `${space.label}. ${isSourceBoard ? 'Current Board' : 'Cards already placed'}`
      : placementTargetLabel
    : isCanvasSpace(space.id) ? `Open Board: ${space.label}` : `Open ${space.label}`);
  openButton.disabled = targetUnavailable;
  if (space.id === activeSpaceId) openButton.setAttribute('aria-current', 'true');

  surface.className = 'space-preview-surface';
  footer.className = 'space-tile-footer';
  renderSpacePreview(surface, space, canvasWidth, canvasHeight);
  openButton.append(surface);
  openButton.addEventListener('click', () => {
    if (choosingPlacementTarget) openBoardPlacementTarget(space.id);
    else navigateToSpace(space.id);
  });

  if (!choosingPlacementTarget && canRenameBoard && editingBoardId === space.id) {
    footer.append(createBoardTitleEditor(space));
  } else {
    footer.append(createSpaceLabel(space, {
      editable: canRenameBoard && !choosingPlacementTarget,
    }));
    if (targetUnavailable) {
      const status = document.createElement('span');
      status.className = 'space-tile-status';
      status.textContent = isSourceBoard ? 'Current' : 'Already placed';
      footer.append(status);
    }
  }

  tile.append(openButton, footer);
  if (!choosingPlacementTarget && canRenameBoard && editingBoardId !== space.id) {
    const board = boards.find(({ id }) => id === space.id);
    tile.append(createBoardFavoriteButton(board, {
      className: 'space-tile-favorite',
      disabled: catalogMutationInFlight,
      onToggle: toggleBoardFavorite,
    }));
    tile.append(createBoardActions(space));
  }

  return tile;
}

function createNewBoardTile() {
  const tile = document.createElement('article');
  const button = document.createElement('button');
  const surface = document.createElement('span');
  const icon = createPlusIcon();
  const footer = document.createElement('div');
  const label = document.createElement('span');

  tile.className = 'space-tile is-create-board';
  button.type = 'button';
  button.className = 'space-tile-open';
  button.setAttribute('aria-label', 'Create Board');
  surface.className = 'space-create-surface';
  footer.className = 'space-tile-footer';
  label.className = 'space-tile-label';
  label.textContent = 'New Board';

  surface.append(icon);
  footer.append(label);
  button.append(surface);
  button.disabled = boardPlacementCommitInFlight;
  button.addEventListener('click', () => {
    if (spacesOverviewPurpose === 'board-placement') openNewBoardPlacementTarget();
    else void createBoard();
  });
  tile.append(button, footer);
  return tile;
}

function createSpacesSourceItem({
  label,
  count = null,
  selected = false,
  onClick,
}) {
  const button = document.createElement('button');
  const labelElement = document.createElement('span');

  button.type = 'button';
  button.className = 'spaces-source-item';
  button.classList.toggle('is-selected', selected);
  if (selected) button.setAttribute('aria-current', 'page');
  labelElement.className = 'spaces-source-item-label';
  labelElement.textContent = label;
  button.append(labelElement);

  if (count !== null) {
    const countElement = document.createElement('span');
    countElement.className = 'spaces-source-item-count';
    countElement.textContent = String(count);
    button.append(countElement);
  }

  button.addEventListener('click', onClick);
  return button;
}

function createSpacesSourceSection(title) {
  const section = document.createElement('section');
  const heading = document.createElement('h2');
  const list = document.createElement('div');

  section.className = 'spaces-source-section';
  heading.className = 'spaces-source-heading';
  heading.textContent = title;
  list.className = 'spaces-source-section-list';
  section.append(heading, list);
  return { section, list };
}

function createWorkspaceCreator() {
  if (!workspaceCreatorOpen) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'spaces-new-workspace';
    button.textContent = '+ New Workspace';
    button.disabled = !auth || catalogMutationInFlight;
    button.addEventListener('click', () => {
      workspaceCreatorOpen = true;
      renderSpacesOverview();
    });
    return button;
  }

  const form = document.createElement('form');
  const input = document.createElement('input');
  form.className = 'spaces-workspace-form';
  input.type = 'text';
  input.name = 'workspace-name';
  input.maxLength = 120;
  input.placeholder = 'Workspace name';
  input.setAttribute('aria-label', 'Workspace name');
  input.disabled = catalogMutationInFlight;
  form.append(input);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void createWorkspace(input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    workspaceCreatorOpen = false;
    renderSpacesOverview();
  });
  requestAnimationFrame(() => input.focus());
  return form;
}

function createSpacesSourceList({ choosingPlacementTarget }) {
  const navigation = document.createElement('aside');
  navigation.className = 'spaces-source-list';
  navigation.setAttribute('aria-label', 'Spaces and Workspaces');

  if (!choosingPlacementTarget) {
    const spacesSection = createSpacesSourceSection('Spaces');
    getSpaces()
      .filter(({ id }) => !isCanvasSpace(id))
      .forEach((space) => {
        spacesSection.list.append(createSpacesSourceItem({
          label: space.label,
          selected: space.id === activeSpaceId,
          onClick: () => navigateToSpace(space.id),
        }));
      });
    navigation.append(spacesSection.section);
  }

  const workspaceSection = createSpacesSourceSection('Workspaces');
  const workspaceFilters = [
    {
      id: WorkspaceFilter.ALL,
      name: 'All Boards',
      count: boards.length,
    },
    ...workspaces.map((workspace) => ({
      ...workspace,
      count: workspaceBoardCount(boards, workspace.id),
    })),
    {
      id: WorkspaceFilter.UNSORTED,
      name: 'Unsorted',
      count: workspaceBoardCount(boards, WorkspaceFilter.UNSORTED),
    },
  ];

  workspaceFilters.forEach((workspace) => {
    workspaceSection.list.append(createSpacesSourceItem({
      label: workspace.name,
      count: workspace.count,
      selected: workspace.id === activeWorkspaceFilter,
      onClick: () => {
        activeWorkspaceFilter = workspace.id;
        renderSpacesOverview();
      },
    }));
  });
  workspaceSection.section.append(createWorkspaceCreator());
  navigation.append(workspaceSection.section);
  return navigation;
}

function createWorkspaceBoardContent({
  choosingPlacementTarget,
  canvasWidth,
  canvasHeight,
}) {
  const content = document.createElement('main');
  const scrollViewport = document.createElement('div');
  const inner = document.createElement('div');
  const header = document.createElement('header');
  const titleGroup = document.createElement('div');
  const heading = document.createElement('h1');
  const description = document.createElement('p');
  const grid = document.createElement('div');
  const filteredBoards = boardsForWorkspace(boards, activeWorkspaceFilter);
  const legacyRanks = createLegacyBoardRankMap(boards);
  const orderedBoards = activeWorkspaceFilter === WorkspaceFilter.ALL
    ? filteredBoards
    : sortBoardsByCatalogRank(filteredBoards, legacyRanks);
  const visibleBoards = !choosingPlacementTarget && catalogBoardFilter === 'pinned'
    ? orderedBoards.filter(isBoardFavorite)
    : orderedBoards;
  const boardSpaces = normalizeBoardSpaces(visibleBoards);
  const reorderable = Boolean(
    auth
    && !choosingPlacementTarget
    && activeWorkspaceFilter !== WorkspaceFilter.ALL
    && catalogBoardFilter === 'all'
    && !catalogMutationInFlight
    && !editingBoardId
    && !pendingBoardDeletionId
  );

  content.className = 'spaces-workspace-content';
  scrollViewport.className = 'spaces-workspace-scroll';
  inner.className = 'spaces-workspace-inner';
  header.className = 'spaces-workspace-header';
  titleGroup.className = 'spaces-workspace-title';
  grid.className = 'spaces-section-grid workspace-board-grid';

  if (choosingPlacementTarget) {
    const count = boardPlacementSession.thoughtIds.length;
    const moving = boardPlacementSession.operation === BoardPlacementOperation.MOVE;
    heading.textContent = `${moving ? 'Move' : 'Place'} ${count} ${count === 1 ? 'card' : 'cards'}`;
    description.textContent = moving
      ? 'Choose a Board. You’ll place the cards before they move.'
      : 'Choose a Board. You’ll place the cards before anything is saved.';
  } else {
    heading.textContent = (
      activeWorkspaceFilter === WorkspaceFilter.UNSORTED
        ? 'Boards'
        : workspaceFilterLabel(activeWorkspaceFilter, workspaces)
    );
    description.textContent = `${visibleBoards.length} ${visibleBoards.length === 1 ? 'Board' : 'Boards'}`;
  }

  titleGroup.append(heading, description);
  header.append(titleGroup);
  if (!choosingPlacementTarget) {
    const filter = document.createElement('div');
    filter.className = 'spaces-board-filter';
    filter.setAttribute('role', 'group');
    filter.setAttribute('aria-label', 'Filter Boards');
    [
      { id: 'all', label: 'All' },
      { id: 'pinned', label: 'Pinned' },
    ].forEach(({ id, label }) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.textContent = label;
      option.className = 'spaces-board-filter-option';
      option.setAttribute('aria-pressed', String(catalogBoardFilter === id));
      option.addEventListener('click', () => {
        if (catalogBoardFilter === id) return;
        catalogBoardFilter = id;
        renderSpacesOverview();
        spacesGrid.querySelector(`.spaces-board-filter-option[aria-pressed="true"]`)?.focus();
      });
      filter.append(option);
    });
    header.append(filter);
  }
  if (auth && (choosingPlacementTarget || catalogBoardFilter === 'all')) {
    grid.append(createNewBoardTile());
  }
  boardSpaces.forEach((space) => {
    grid.append(createSpaceTile(space, canvasWidth, canvasHeight, { reorderable }));
  });
  if (!choosingPlacementTarget && catalogBoardFilter === 'pinned' && !visibleBoards.length) {
    const empty = document.createElement('p');
    empty.className = 'spaces-pinned-empty';
    empty.textContent = 'No pinned Boards here yet. Star a Board to keep it close.';
    grid.append(empty);
  }
  inner.append(header, grid);
  scrollViewport.append(inner);
  content.append(scrollViewport);
  return {
    content,
    grid,
    scrollViewport,
    reorderable,
  };
}

function renderSpacesOverview() {
  boardReorderController?.destroy();
  boardReorderController = null;
  spacesGrid.replaceChildren();
  spacesOverview.dataset.purpose = spacesOverviewPurpose;
  const canvasBounds = canvas.getBoundingClientRect();
  const canvasWidth = Math.max(1, canvasBounds.width);
  const canvasHeight = Math.max(1, canvasBounds.height - RESERVED_BOTTOM_SPACE);
  const choosingPlacementTarget = Boolean(
    spacesOverviewPurpose === 'board-placement' && boardPlacementSession,
  );
  const workspaceContent = createWorkspaceBoardContent({
    choosingPlacementTarget,
    canvasWidth,
    canvasHeight,
  });
  spacesGrid.append(
    createSpacesSourceList({ choosingPlacementTarget }),
    workspaceContent.content,
  );

  if (workspaceContent.reorderable) {
    boardReorderController = createBoardReorderController({
      grid: workspaceContent.grid,
      scrollContainer: workspaceContent.scrollViewport,
      onCommit: reorderBoard,
      onAnnounce: announce,
    });
  }
}

function findSpaceTileInDirection(tiles, currentTile, key) {
  const currentRect = currentTile.getBoundingClientRect();
  const currentCenter = {
    x: currentRect.left + currentRect.width / 2,
    y: currentRect.top + currentRect.height / 2,
  };
  const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
  const direction = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;

  return tiles
    .filter((tile) => tile !== currentTile)
    .map((tile) => {
      const rect = tile.getBoundingClientRect();
      const deltaX = rect.left + rect.width / 2 - currentCenter.x;
      const deltaY = rect.top + rect.height / 2 - currentCenter.y;
      const primary = (horizontal ? deltaX : deltaY) * direction;
      const crossAxis = Math.abs(horizontal ? deltaY : deltaX);
      return { tile, primary, score: primary + crossAxis * 4 };
    })
    .filter(({ primary }) => primary > 1)
    .sort((left, right) => left.score - right.score)[0]?.tile || null;
}

function closeSpacesOverview({ restoreFocus = true, preservePurpose = false } = {}) {
  if (viewMode !== 'spaces') return;
  const focusTarget = spacesOverviewReturnFocus;
  spacesOverviewReturnFocus = spacesButton;
  viewMode = 'canvas';
  if (!preservePurpose) spacesOverviewPurpose = 'navigation';
  renderAppChrome();
  renderCanvasCamera();
  spacesOverview.hidden = true;
  if (isSpatialSpace(activeSpaceId)) void activateSpatialView();
  else {
    renderThoughtInspector();
    if (isFlowSpace(activeSpaceId)) ensureFlowAnimation();
  }
  if (restoreFocus) {
    const fallbackTarget = !boardContext.hidden && !boardContext.disabled
      ? boardContext
      : spacesButton;
    const target = (
      focusTarget?.isConnected
      && !focusTarget.hidden
      && !focusTarget.disabled
    )
      ? focusTarget
      : fallbackTarget;
    target.focus();
  }
}

function navigateToSpace(
  spaceId,
  {
    historyMode = 'push',
    remember = true,
  } = {},
) {
  if (!isSpaceId(spaceId)) return false;

  const currentUrlSpaceId = readSpaceIdFromSearch(window.location.search);
  activateSpace(spaceId);

  if (historyMode !== 'none' && currentUrlSpaceId !== spaceId) {
    const url = buildSpaceUrl(window.location.href, spaceId);
    const method = historyMode === 'replace' ? 'replaceState' : 'pushState';
    window.history[method]({ spaceId }, '', url);
  }

  if (remember) saveLastSpaceId(spaceId);
  if (auth?.id && boards.some(({ id }) => id === spaceId)) {
    recentBoardIds = addRecentBoardId(
      recentBoardIds,
      spaceId,
      new Set(boards.map(({ id }) => id)),
    );
    saveRecentBoardIds(localStorage, auth.id, recentBoardIds);
  }
  return true;
}

function restoreSpaceNavigation() {
  const requestedSpaceId = readSpaceIdFromSearch(window.location.search);
  const spaceId = resolveSpaceId({
    requestedSpaceId,
    rememberedSpaceId: loadLastSpaceId(),
    isValid: isSpaceId,
    fallbackSpaceId: DEFAULT_SPACE_ID,
  });

  navigateToSpace(spaceId, {
    historyMode: requestedSpaceId === spaceId ? 'none' : 'replace',
  });
}

function activateSpace(spaceId) {
  if (!isSpaceId(spaceId)) return;

  boardSwitcher?.close({ restoreFocus: false });
  clearComposerRelation();
  if (magnetEditor) closeMagnetEditor({ restoreMotion: true });
  if (connectionEditor) closeConnectionEditor();
  if (boardSelection) closeBoardSelection();
  stopDrag();
  finishBoardArrangeAnimation();
  stopCanvasPan();
  deactivateSpatialView();
  boardRenderScheduler.cancel();
  if (flowAnimationFrameId !== null) {
    cancelAnimationFrame(flowAnimationFrameId);
    flowAnimationFrameId = null;
  }
  if (canvasScaleAnimationId) {
    cancelAnimationFrame(canvasScaleAnimationId);
    canvasScaleAnimationId = null;
  }
  saveCanvasCamera();

  activeSpaceId = spaceId;
  renderAppChrome();
  canvasCamera = loadCanvasCamera(activeSpaceId);
  renderCanvasCamera();
  if (isFlowSpace(activeSpaceId)) refreshFlowGeometry();
  else {
    cachedFlowBounds = null;
    cachedFlowVisibleTarget = null;
    flowScene.invalidate();
    flowScene.clearHovered();
  }

  if (isSpatialSpace(activeSpaceId)) {
    initializeThoughtVisibility();
    syncMountedThoughtElements();
    rebuildConnectionLayer();
    updateUi();
    closeSpacesOverview();
    if (applicationReady) void activateSpatialView();

    const label = getSpaces().find((space) => space.id === activeSpaceId)?.label;
    announce(`${label || 'Space'} opened.`);
    return;
  }

  const canvasActive = isCanvasSpace(activeSpaceId);
  const flowActive = isFlowSpace(activeSpaceId);

  initializeThoughtVisibility();
  syncMountedThoughtElements();
  getMountedThoughts().forEach((thought) => {
    measureThought(thought);
    if (canvasActive) {
      applyCanvasPlacement(thought);
    } else if (flowActive && thought.pinned) {
      applyPinnedLayout(thought);
      constrainThought(thought);
    }
    renderThought(thought);
  });
  if (flowActive) {
    refreshFlowGeometry();
    refreshFlowHoveredComponents();
  }

  rebuildConnectionLayer();
  updateUi();
  closeSpacesOverview();

  if (flowActive) {
    ensureFlowAnimation();
  } else if (canvasActive) {
    boardRenderScheduler.request({
      allCards: true,
      connections: true,
      minimap: true,
      controls: true,
    });
  }

  const label = getSpaces().find((space) => space.id === activeSpaceId)?.label;
  announce(`${label || 'Space'} opened.`);
}

function openSpacesOverview({
  returnFocus = spacesButton,
  purpose = 'navigation',
  workspaceFilter = null,
} = {}) {
  boardSwitcher?.close({ restoreFocus: false });
  if (boardArrangeInFlight) {
    announce('Wait until the Board finishes arranging.');
    return;
  }
  if (magnetEditor) closeMagnetEditor({ restoreMotion: true });
  if (connectionEditor) closeConnectionEditor();
  if (boardSelection) closeBoardSelection();
  stopDrag();
  finishBoardArrangeAnimation();
  spatialView?.deactivate();
  knowledgeKindPicker.close();
  if (isFlowSpace(activeSpaceId)) {
    thoughts
      .filter((thought) => thought.pinned && isThoughtAvailableInActiveSpace(thought))
      .forEach(updatePinnedLayoutMeta);
  }
  saveThoughts();

  spacesOverviewReturnFocus = returnFocus instanceof HTMLElement
    ? returnFocus
    : spacesButton;
  spacesOverviewPurpose = purpose === 'board-placement' && boardPlacementSession
    ? 'board-placement'
    : 'navigation';
  if (spacesOverviewPurpose === 'navigation') catalogBoardFilter = 'all';
  const currentBoard = boards.find(({ id }) => id === activeSpaceId);
  const sourceBoard = spacesOverviewPurpose === 'board-placement'
    ? boards.find(({ id }) => id === boardPlacementSession?.sourceBoardId)
    : currentBoard;
  if (workspaceFilter && isWorkspaceFilterAvailable(workspaceFilter, workspaces)) {
    activeWorkspaceFilter = workspaceFilter;
  } else if (sourceBoard) {
    activeWorkspaceFilter = workspaceFilterForBoard(sourceBoard, workspaces);
  } else if (!isWorkspaceFilterAvailable(activeWorkspaceFilter, workspaces)) {
    activeWorkspaceFilter = WorkspaceFilter.ALL;
  }
  viewMode = 'spaces';
  renderAppChrome();
  renderCanvasCamera();
  renderThoughtInspector();
  renderSpacesOverview();
  spacesOverview.hidden = false;
  const activeSpaceControl = spacesGrid.querySelector(
    `[data-space-id="${activeSpaceId}"]`,
  );
  const firstPlacementTarget = spacesGrid.querySelector(
    '.space-tile-open:not(:disabled)',
  );
  if (spacesOverviewPurpose === 'board-placement' && firstPlacementTarget) {
    firstPlacementTarget.focus();
  } else if (activeSpaceControl) {
    activeSpaceControl.scrollIntoView({
      block: 'center',
      inline: 'nearest',
      behavior: 'instant',
    });
    activeSpaceControl.focus({ preventScroll: true });
  } else {
    spacesGrid.querySelector('.spaces-source-item.is-selected')?.focus();
  }
}

function renderAppChrome() {
  const chrome = deriveAppChromeState({
    applicationReady,
    viewMode,
    canvasActive: isCanvasSpace(activeSpaceId),
    boardThoughtCount: getBoardThoughts().length,
  });

  boardContext.hidden = !chrome.boardContextVisible;
  boardQuickNav.hidden = !chrome.boardContextVisible;
  spacesButton.hidden = !chrome.spacesButtonVisible;
  navigationHud.hidden = !chrome.navigationHudVisible;

  if (!chrome.boardContextVisible) {
    boardContextWorkspace.hidden = true;
    boardContextDivider.hidden = true;
    boardContextWorkspace.textContent = '';
    boardContextTitle.textContent = '';
    boardContext.removeAttribute('title');
    boardContext.removeAttribute('aria-label');
    return;
  }

  const board = boards.find(({ id }) => id === activeSpaceId);
  const boardTitle = board?.title || getSpace(activeSpaceId).label;
  const workspace = workspaceForBoard(board, workspaces);
  const contextLabel = workspace
    ? `${workspace.name} / ${boardTitle}`
    : boardTitle;
  boardContextWorkspace.hidden = !workspace;
  boardContextDivider.hidden = !workspace;
  boardContextWorkspace.textContent = workspace?.name || '';
  boardContextTitle.textContent = boardTitle;
  boardContext.title = `Switch Board · ${contextLabel}`;
  boardContext.setAttribute(
    'aria-label',
    `Switch Board. Current Board: ${contextLabel}`,
  );
}

function updateUi() {
  const boardActive = isCanvasSpace(activeSpaceId);
  const spatialActive = isSpatialSpace(activeSpaceId);
  if (!boardActive) boardConnectionsPopover.close();
  renderAppChrome();
  const anchorsAvailable = boardActive || spatialActive;
  anchorsButton.hidden = !anchorsAvailable;
  if (!anchorsAvailable && anchorsDialog.open) anchorsPanel.close();
  const hasAvailableThoughts = thoughts.some(isThoughtAvailableInActiveSpace);
  const thoughtDataStillLoading = Boolean(
    auth
    && (
      !serverStateReady
      || serverThoughtsNextCursor
    )
  );
  emptyState.hidden = (
    !applicationReady
    || hasAvailableThoughts
    || thoughtDataStillLoading
  );
  if (boardActive) {
    emptyStateTitle.textContent = 'Your Board is empty';
    emptyStateDescription.textContent = 'Add a card, then drag the board to move or pinch to zoom out.';
  } else if (spatialActive) {
    emptyStateTitle.textContent = 'Your knowledge graph is empty';
    emptyStateDescription.textContent = 'Add a thought below. Connections will shape the graph automatically.';
  } else {
    emptyStateTitle.textContent = 'Let your thought take flight';
    emptyStateDescription.textContent = 'Write it below. Drag cards, pin what matters — the rest will move on their own.';
  }
  if (historyDialog.open) renderHistory();
  if (anchorsDialog.open) renderAnchors();
  renderThoughtInspector();
  updateManualRefreshControls();
  renderBoardArrangeControl();
  renderBoardExpansionControls();
  refreshBoardConnectionsPopover();
}

function announce(message) {
  announcer.textContent = '';
  window.setTimeout(() => { announcer.textContent = message; }, 10);
}

function animate(timestamp) {
  flowAnimationFrameId = null;
  if (!isFlowSpace(activeSpaceId)) return;

  const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
  lastTimestamp = timestamp;
  const reducedMotion = reducedMotionQuery.matches;
  const motionScale = reducedMotion ? REDUCED_MOTION_TIME_SCALE : 1;

  if (viewMode === 'spaces') return;

  const modalHistoryOpen = (
    historyDialog.open
    && historyDialog.dataset.presentation === 'modal'
  );
  if (modalHistoryOpen || anchorsDialog.open) {
    ensureFlowAnimation();
    return;
  }

  const scene = flowScene.getSnapshot();
  let physicsResult = null;

  if (!magnetEditor && !connectionEditor && !thoughtEditor.isOpen()) {
    const hoveredComponentIds = new Set(scene.hoveredComponentIds);

    if (knowledgeKindEditor?.thoughtId) {
      const editedThought = getThoughtById(knowledgeKindEditor.thoughtId);
      const editedComponent = editedThought ? getMagnetComponent(editedThought) : null;
      if (editedComponent) hoveredComponentIds.add(editedComponent.id);
    }

    physicsResult = magnetPhysics.advance(delta, {
      activeComponentIds: scene.activeComponentIds,
      activeThoughtIds: scene.activeThoughtIds,
      hoveredComponentIds,
      motionScale,
    });
  }

  scene.activeComponents.forEach((component) => {
    if (isMagnetComponentPinned(component) || magnetEditor) return;
    const state = getVisibilityState(component);
    const members = getMagnetComponentMembers(component);
    if (
      state.status === 'entering'
      && members.some((member) => intersectsPlayfield(member, scene.bounds))
    ) {
      state.status = 'visible';
    } else if (
      state.status === 'visible'
      && isMagnetComponentFullyOutside(component, scene.bounds)
    ) {
      hideThought(members[0]);
    }
  });

  if (physicsResult?.stepped) {
    physicsResult.updatedThoughtIds.forEach((thoughtId) => {
      const thought = getThoughtById(thoughtId);
      if (thought?.element) renderThought(thought);
    });
    connectionRenderer.update();
  }

  if (!magnetEditor && !connectionEditor && !thoughtEditor.isOpen()) {
    maybeSpawnThought(timestamp, reducedMotion, scene);
  }
  ensureFlowAnimation();
}

function showAccountView(view, { focus = null } = {}) {
  const overviewVisible = view === 'overview';
  accountPopover.dataset.view = overviewVisible ? 'overview' : 'menu';
  accountPopover.setAttribute(
    'aria-label',
    overviewVisible ? 'Knowledge Overview' : 'Account',
  );
  accountMenuView.hidden = overviewVisible;
  knowledgeOverviewRoot.hidden = !overviewVisible;

  if (overviewVisible) {
    void knowledgeOverview.open();
  } else {
    knowledgeOverview.close();
  }
  focus?.focus();
}

function closeAccountMenu({ restoreFocus = false } = {}) {
  showAccountView('menu');
  if (accountPopover.hidden) return;
  accountPopover.hidden = true;
  accountTrigger.setAttribute('aria-expanded', 'false');
  if (restoreFocus) accountTrigger.focus();
}

function updateTelegramMenuItem() {
  telegramSettingsMenuItem.textContent = getTelegramMenuLabel(
    telegramAccountConnected,
  );
}

function renderTelegramSettings() {
  const states = {
    idle: {
      label: 'Checking…',
      description: 'Checking your Telegram connection.',
    },
    disconnected: {
      label: 'Not connected',
      description: (
        'Connect once, then every private text message you send to the bot '
        + 'can become a thought.'
      ),
    },
    waiting: {
      label: 'Waiting for Telegram',
      description: (
        'Press Start in Telegram, then return here. The connection link '
        + 'expires after 10 minutes.'
      ),
    },
    connected: {
      label: 'Connected',
      description: 'Messages sent to the bot are saved to this account.',
    },
  };
  const view = states[telegramSettingsView] || states.idle;
  const isLoading = telegramSettingsView === 'idle';
  const isWaiting = telegramSettingsView === 'waiting';
  const isConnected = telegramSettingsView === 'connected';

  telegramSettingsStatus.dataset.state = telegramSettingsView;
  telegramSettingsStatusLabel.textContent = view.label;
  telegramSettingsDescription.textContent = view.description;
  telegramSettingsError.textContent = telegramSettingsErrorMessage;
  telegramSettingsError.hidden = !telegramSettingsErrorMessage;

  telegramConnect.hidden = isLoading || isConnected;
  telegramConnect.textContent = isWaiting ? 'Open Telegram' : 'Connect Telegram';
  telegramCheckStatus.hidden = !isWaiting;
  telegramDisconnect.hidden = !isConnected;

  const disabled = telegramSettingsActionInFlight || Boolean(telegramSettingsRequest);
  telegramConnect.disabled = disabled;
  telegramCheckStatus.disabled = disabled;
  telegramDisconnect.disabled = disabled;
}

async function loadTelegramConnection({ preserveWaiting = false } = {}) {
  if (telegramSettingsRequest) return telegramSettingsRequest;

  const keepWaiting = (
    preserveWaiting
    && telegramSettingsView === 'waiting'
    && isTrustedTelegramConnectUrl(telegramSettingsConnectUrl)
  );
  telegramSettingsErrorMessage = '';
  if (!keepWaiting) telegramSettingsView = 'idle';
  renderTelegramSettings();

  telegramSettingsRequest = requestApi('/integrations/telegram/account/')
    .then((payload) => {
      const connection = normalizeTelegramConnection(payload);
      telegramAccountConnected = connection.connected;
      updateTelegramMenuItem();
      if (connection.connected) {
        telegramSettingsView = 'connected';
        telegramSettingsConnectUrl = null;
      } else if (keepWaiting) {
        telegramSettingsView = 'waiting';
      } else {
        telegramSettingsView = 'disconnected';
        telegramSettingsConnectUrl = null;
      }
    })
    .catch((error) => {
      telegramSettingsView = keepWaiting ? 'waiting' : 'disconnected';
      telegramSettingsErrorMessage = `Could not check Telegram: ${error.message}`;
    })
    .finally(() => {
      telegramSettingsRequest = null;
      renderTelegramSettings();
    });

  return telegramSettingsRequest;
}

function openTelegramSettings() {
  if (!auth || telegramSettingsDialog.open) return;
  closeAccountMenu();
  telegramSettingsView = 'idle';
  telegramSettingsErrorMessage = '';
  telegramSettingsConnectUrl = null;
  renderTelegramSettings();
  telegramSettingsDialog.showModal();
  void loadTelegramConnection();
}

async function connectTelegram() {
  if (telegramSettingsActionInFlight) return;
  if (
    telegramSettingsView === 'waiting'
    && isTrustedTelegramConnectUrl(telegramSettingsConnectUrl)
  ) {
    window.location.assign(telegramSettingsConnectUrl);
    return;
  }

  telegramSettingsActionInFlight = true;
  telegramSettingsErrorMessage = '';
  renderTelegramSettings();
  let connectUrl = null;

  try {
    const connection = normalizeTelegramConnection(await requestApi(
      '/integrations/telegram/account/',
      { method: 'POST', body: {} },
    ));
    if (connection.connected) {
      telegramAccountConnected = true;
      updateTelegramMenuItem();
      telegramSettingsView = 'connected';
      telegramSettingsConnectUrl = null;
    } else if (isTrustedTelegramConnectUrl(connection.connectUrl)) {
      telegramSettingsView = 'waiting';
      telegramSettingsConnectUrl = connection.connectUrl;
      connectUrl = connection.connectUrl;
    } else {
      throw new Error('The server returned an invalid Telegram link.');
    }
  } catch (error) {
    telegramSettingsView = 'disconnected';
    telegramSettingsErrorMessage = `Could not connect Telegram: ${error.message}`;
  } finally {
    telegramSettingsActionInFlight = false;
    renderTelegramSettings();
  }

  if (connectUrl) window.location.assign(connectUrl);
}

async function disconnectTelegram() {
  if (telegramSettingsActionInFlight) return;
  telegramSettingsActionInFlight = true;
  telegramSettingsErrorMessage = '';
  renderTelegramSettings();

  try {
    await requestApi('/integrations/telegram/account/', { method: 'DELETE' });
    telegramAccountConnected = false;
    updateTelegramMenuItem();
    telegramSettingsView = 'disconnected';
    telegramSettingsConnectUrl = null;
  } catch (error) {
    telegramSettingsErrorMessage = `Could not disconnect Telegram: ${error.message}`;
  } finally {
    telegramSettingsActionInFlight = false;
    renderTelegramSettings();
  }
}

function toggleAccountMenu() {
  if (!auth) return;

  const willOpen = accountPopover.hidden;
  if (willOpen) showAccountView('menu');
  accountPopover.hidden = !willOpen;
  accountTrigger.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) knowledgeOverviewOpen.focus();
}

function updateAccountControl() {
  closeAccountMenu();

  if (!sessionValidated) {
    accountTrigger.disabled = true;
    accountTriggerLabel.hidden = false;
    accountTriggerLabel.textContent = 'Checking…';
    accountTrigger.title = 'Checking your sign-in session';

    accountTrigger.removeAttribute('aria-haspopup');
    accountTrigger.setAttribute('aria-expanded', 'false');
    accountTrigger.classList.remove('is-authenticated');
    accountAvatar.hidden = true;
    accountChevron.hidden = true;
    accountAuthenticatedContent.hidden = true;
    signOutMenuItem.hidden = true;
    return;
  }

  accountTrigger.disabled = false;

  if (!auth) {
    accountTriggerLabel.hidden = false;
    accountTriggerLabel.textContent = 'Sign in';
    accountTrigger.title = 'Sign in';

    accountTrigger.removeAttribute('aria-haspopup');
    accountTrigger.removeAttribute('aria-expanded');
    accountTrigger.classList.remove('is-authenticated');
    accountAvatar.hidden = true;
    accountChevron.hidden = true;
    accountAuthenticatedContent.hidden = true;
    signOutMenuItem.hidden = true;

    if (telegramSettingsDialog.open) telegramSettingsDialog.close();
    return;
  }

  const initial = auth.email.trim().charAt(0).toUpperCase() || 'M';

  accountTrigger.classList.add('is-authenticated');
  accountTrigger.setAttribute('aria-haspopup', 'dialog');
  accountTrigger.setAttribute('aria-expanded', 'false');
  accountTrigger.title = `Account: ${auth.email}`;

  accountTriggerLabel.hidden = true;
  accountAvatar.hidden = false;
  accountAvatar.textContent = initial;
  accountChevron.hidden = false;
  accountAuthenticatedContent.hidden = false;
  accountMenuAvatar.textContent = initial;
  accountEmail.textContent = auth.email;
  signOutMenuItem.hidden = false;
}

function startLogin({ switchAccount = false } = {}) {
  closeAccountMenu();
  knowledgeKindPicker.close();
  saveThoughts();
  const query = switchAccount ? '?switch=1' : '';
  window.location.assign(`${API_URL}/auth/sso/login/${query}`);
}

function clearSsoFragment() {
  window.history.replaceState(
    null,
    document.title,
    `${window.location.pathname}${window.location.search}`,
  );
}

async function exchangeSsoCallback() {
  const { code, error } = parseSsoFragment(window.location.hash);
  if (!code && !error) return false;
  clearSsoFragment();

  if (error) {
    if (error === 'access_denied') return false;
    throw new Error('Majom ID could not complete sign in.');
  }

  const response = await fetch(`${API_URL}/auth/sso/exchange/`, {
    method: 'POST',
    headers: buildBearerHeaders({ hasBody: true }),
    body: JSON.stringify({ code }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(apiErrorMessage(payload));

  applyTokenSession(payload);
  return true;
}

async function loadCurrentIdentity() {
  const response = await fetch(`${API_URL}/auth/sso/me/`, {
    headers: buildBearerHeaders({ accessToken }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, payload);

  const account = parseIdentityResponse(payload);
  if (!account) throw new Error('The server returned an invalid account identity.');
  auth = account;
  storeAuth();
}

async function activateAuthenticatedAccount() {
  const finishActivation = pageLoadDiagnostics.begin('account:activate');
  try {
    clearSpatialNavigationHistory();
    resetPaginatedThoughtState();
    sessionValidated = true;
    serverStateReady = false;
    clearLegacyAccountSnapshot(auth.id);
    legacyOutboxQuarantined = quarantineLegacyOutbox(auth.id);
    const finishLocalStateRead = pageLoadDiagnostics.begin('local-state:account-read');
    const guestThoughts = loadStoredThoughts(STORAGE_KEY);
    const outboxOperations = loadOutbox(auth.id);
    const pendingForAccount = loadPendingThoughts(auth.id);
    const thoughtsToSync = mergeThoughts(pendingForAccount, guestThoughts);
    syncPending = thoughtsToSync.length > 0;
    finishLocalStateRead('complete', {
      guestThoughtCount: guestThoughts.length,
      pendingThoughtCount: pendingForAccount.length,
      syncPending,
      ...summarizeOutbox(outboxOperations),
    });
    if (syncPending) {
      storePendingThoughts(auth.id, thoughtsToSync);
      localStorage.removeItem(STORAGE_KEY);
    }
    const finishLocalStateHydration = pageLoadDiagnostics.begin('local-state:account-hydrate', {
      syncThoughtCount: thoughtsToSync.length,
    });
    replaceThoughts(
      thoughtsToSync.slice(0, INITIAL_THOUGHT_PAGE_SIZE),
      { persist: false },
    );
    finishLocalStateHydration('complete', { renderedThoughtCount: thoughts.length });
    updateAccountControl();

    const finishTelegram = pageLoadDiagnostics.begin('telegram:status', {
      blocking: false,
    });
    void loadTelegramConnection().then(() => {
      finishTelegram('complete', { connected: Boolean(telegramAccountConnected) });
    });
    if (legacyOutboxQuarantined) {
      announce('Older unsynced changes were paused to protect server data.');
    }

    const finishServerBootstrap = pageLoadDiagnostics.begin('account:server-bootstrap');
    const [thoughtsReady, boardsReady] = await Promise.all([
      restoreAuthenticatedThoughts(),
      loadBoardCatalog(),
    ]);
    finishServerBootstrap('complete', { thoughtsReady, boardsReady });
    finishActivation('complete', {
      thoughtsReady,
      boardsReady,
      thoughtCount: thoughts.length,
    });
    if (thoughtsReady) announce('Signed in.');
    return thoughtsReady;
  } catch (error) {
    finishActivation('failed', pageLoadErrorDetails(error));
    throw error;
  }
}

async function restoreTokenSession() {
  const finishSessionRestore = pageLoadDiagnostics.begin('session:restore', {
    hasRefreshToken: Boolean(refreshToken),
  });
  let callbackError = null;
  let completedLogin = false;
  const finishSsoCallback = pageLoadDiagnostics.begin('session:sso-callback');
  try {
    completedLogin = await exchangeSsoCallback();
    finishSsoCallback(completedLogin ? 'complete' : 'skipped', { completedLogin });
  } catch (error) {
    callbackError = error;
    finishSsoCallback('failed', pageLoadErrorDetails(error));
  }

  try {
    if (!completedLogin) {
      if (!refreshToken) {
        if (callbackError) throw callbackError;
        clearAuthenticatedState(null);
        finishSessionRestore('complete', { mode: 'guest' });
        return false;
      }
      const finishRefresh = pageLoadDiagnostics.begin('session:refresh-token');
      try {
        await refreshAccessToken();
        finishRefresh('complete');
      } catch (error) {
        finishRefresh('failed', pageLoadErrorDetails(error));
        throw error;
      }
      const finishIdentity = pageLoadDiagnostics.begin('session:identity');
      try {
        await loadCurrentIdentity();
        finishIdentity('complete');
      } catch (error) {
        finishIdentity('failed', pageLoadErrorDetails(error));
        throw error;
      }
      if (callbackError) {
        announce(`Could not switch account: ${callbackError.message}`);
      }
    }
    const activated = await activateAuthenticatedAccount();
    finishSessionRestore('complete', {
      mode: 'authenticated',
      activated,
    });
    return activated;
  } catch (error) {
    finishSessionRestore('failed', pageLoadErrorDetails(error));
    sessionValidated = true;
    clearAuthenticatedState(`Could not check your sign-in session: ${error.message}`);
    return false;
  }
}

async function initializeApplication() {
  const finishInitialization = pageLoadDiagnostics.begin('application:initialize');
  setApplicationReady(false);
  let initializationError = null;

  try {
    await restoreTokenSession();
    const finishNavigation = pageLoadDiagnostics.begin('navigation:restore');
    restoreSpaceNavigation();
    window.addEventListener('popstate', restoreSpaceNavigation);
    finishNavigation('complete', { activeSpaceKind: getSpace(activeSpaceId)?.kind || 'unknown' });
  } catch (error) {
    initializationError = error;
    throw error;
  } finally {
    setApplicationReady(true);
    updateUi();
    ensureFlowAnimation();
    pageLoadDiagnostics.mark('animation:started');
    finishInitialization(initializationError ? 'failed' : 'complete', {
      authenticated: Boolean(auth),
      thoughtCount: thoughts.length,
      boardCount: boards.length,
      activeSpaceKind: getSpace(activeSpaceId)?.kind || 'unknown',
      ...(initializationError ? pageLoadErrorDetails(initializationError) : {}),
    });
    if (isSpatialSpace(activeSpaceId)) {
      pageLoadDiagnostics.mark('spatial:activate:scheduled', { blocking: false });
      void activateSpatialView();
    }
  }
}

function clearAuthenticatedState(message) {
  clearSpatialNavigationHistory();
  resetPaginatedThoughtState();
  knowledgeKindPicker.close();
  saveThoughts();
  window.clearTimeout(outboxRetryTimer);
  outboxRetryDelay = 2000;
  auth = null;
  telegramAccountConnected = null;
  updateTelegramMenuItem();
  accessToken = null;
  storeRefreshToken(null);
  sessionValidated = true;
  serverStateReady = true;
  syncPending = false;
  syncOperationId += 1;
  syncInFlight = false;
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  updateAccountControl();
  const guestThoughts = loadStoredThoughts(STORAGE_KEY);
  const finishGuestHydration = pageLoadDiagnostics.begin('cache:guest-hydrate', {
    thoughtCount: guestThoughts.length,
  });
  replaceThoughts(guestThoughts);
  finishGuestHydration('complete', { renderedThoughtCount: thoughts.length });
  applyWorkspaceRecords([]);
  applyBoardRecords([]);
  if (message) announce(message);
}

async function signOut(message = 'Signed out. Local thoughts stay on this browser.') {
  const tokenToRevoke = refreshToken;
  try {
    if (tokenToRevoke) {
      await fetch(`${API_URL}/auth/token/blacklist/`, {
        method: 'POST',
        headers: buildBearerHeaders({ hasBody: true }),
        body: JSON.stringify({ refresh: tokenToRevoke }),
      });
    }
  } finally {
    clearAuthenticatedState(message);
  }
}

function switchAccount() {
  closeAccountMenu();
  startLogin({ switchAccount: true });
}

knowledgePickerTrigger.addEventListener('click', openComposerKnowledgeKindPicker);
knowledgePickerTrigger.addEventListener('keydown', (event) => {
  handleKnowledgeKindTriggerKeyDown(event, openComposerKnowledgeKindPicker);
});

thoughtFocusKind.addEventListener('click', openThoughtFocusKnowledgeKindPicker);
thoughtFocusKind.addEventListener('keydown', (event) => {
  handleKnowledgeKindTriggerKeyDown(event, openThoughtFocusKnowledgeKindPicker);
});

input.addEventListener('input', resizeComposer);
input.addEventListener('keydown', (event) => {
  if (event.isComposing || event.key !== 'Enter' || event.shiftKey) return;
  event.preventDefault();
  form.requestSubmit();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (handlingThoughtSubmit) return;

  const submittedText = input.value;
  if (!submittedText.trim()) return;
  const relationTargetId = composerRelationTargetId;
  const draft = {
    kind: composerKnowledgeKind,
    text: submittedText,
    links: composerLinkFields.getValue(),
  };

  handlingThoughtSubmit = true;
  try {
    const added = await addThought(draft, { relationTargetId });
    if (added) {
      input.value = '';
      composerLinkFields.reset();
      clearComposerRelation();
    }
  } finally {
    handlingThoughtSubmit = false;
    resizeComposer();
    input.focus({ preventScroll: true });
  }
});

spatialOrbitButton.addEventListener('click', () => {
  closeSpatialLayoutMenu();
  spatialView?.setOrbit(!spatialOrbitActive);
});

spatialFitButton.addEventListener('click', () => {
  if (!spatialView?.fitAll()) announce('The Spatial graph is empty.');
});
spatialFocusButton.addEventListener('click', () => {
  if (!focusSelectedSpatialThought()) {
    announce('Select a node to focus it.');
  }
});
spatialBackButton.addEventListener('click', navigateSpatialBack);
spatialContextButton.addEventListener('click', () => {
  const contextShown = showSpatialContext(selectedThoughtId);
  closeSpatialLayoutMenu();
  if (!contextShown) {
    announce('Select a thought to show its context.');
  }
});
spatialShowAll.addEventListener('click', showAllSpatialThoughts);
spatialLayoutButton.addEventListener('click', () => {
  const willOpen = spatialLayoutMenu.hidden;
  spatialLayoutMenu.hidden = !willOpen;
  spatialLayoutButton.setAttribute('aria-expanded', String(willOpen));
});
spatialLayoutOptions.forEach((option) => {
  option.addEventListener('click', () => setSpatialLayoutMode(option.dataset.spatialLayout));
});
spatialResetButton.addEventListener('click', () => spatialView?.resetView());
spatialInspectorClose.addEventListener('click', clearThoughtSelection);
spatialInspectorEdit.addEventListener('click', () => {
  const thought = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  if (thought) startThoughtTextEditing(thought);
});
spatialInspectorConnect.addEventListener('click', () => {
  const thought = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  if (thought) openConnectionEditor(thought);
});
spatialInspectorAddRelated.addEventListener('click', beginRelatedThought);
spatialInspectorPin.addEventListener('click', toggleSpatialPositionPin);
spatialInspectorMore.addEventListener('click', () => {
  if (spatialInspectorMore.disabled) return;
  const willOpen = spatialInspectorMenu.hidden;
  spatialInspectorMenu.hidden = !willOpen;
  spatialInspectorMore.setAttribute('aria-expanded', String(willOpen));
});
spatialInspectorAnchor.addEventListener('click', () => {
  const thought = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  if (!thought) return;

  toggleThoughtAnchor(thought);
});
spatialInspectorOpenMap.addEventListener('click', () => {
  const thought = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  if (thought) openConnectionMap(thought.id);
});
spatialInspectorRemoveBoard.addEventListener('click', (event) => {
  const thought = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  const removed = removeThoughtFromBoard(thought);
  if (removed && event.detail === 0) {
    boardActionUndo.focus({ preventScroll: true });
  }
});
spatialInspectorCopyId.addEventListener('click', () => void copySelectedThoughtId());
spatialInspectorDelete.addEventListener('click', () => {
  const thought = selectedThoughtId ? getThoughtById(selectedThoughtId) : null;
  openThoughtDeleteConfirmation(thought);
});
deleteThoughtCancel.addEventListener('click', () => {
  pendingThoughtDeletionId = null;
  deleteThoughtDialog.close();
});
deleteThoughtConfirm.addEventListener('click', () => {
  const thoughtId = pendingThoughtDeletionId;
  pendingThoughtDeletionId = null;
  deleteThoughtDialog.close();

  const thought = thoughtId ? getThoughtById(thoughtId) : null;
  if (thought) removeThought(thought);
});
deleteThoughtDialog.addEventListener('close', () => {
  pendingThoughtDeletionId = null;
});
deleteBoardCancel.addEventListener('click', () => deleteBoardDialog.close());
deleteBoardConfirm.addEventListener('click', () => {
  if (pendingBoardDeletionId) void deleteBoard(pendingBoardDeletionId);
});
deleteBoardDialog.addEventListener('cancel', (event) => {
  if (boardDeleteInFlight) event.preventDefault();
});
deleteBoardDialog.addEventListener('close', () => {
  pendingBoardDeletionId = null;
});

accountTrigger.addEventListener('click', () => {
  if (!sessionValidated) return;

  if (!auth) {
    startLogin();
    return;
  }

  if (boardArrangeInFlight) {
    announce('Wait until the Board finishes arranging.');
    return;
  }
  if (magnetEditor) closeMagnetEditor({ restoreMotion: true });
  if (connectionEditor) closeConnectionEditor();
  toggleAccountMenu();
});
knowledgeOverviewOpen.addEventListener('click', () => {
  showAccountView('overview');
});
telegramSettingsMenuItem.addEventListener('click', openTelegramSettings);
switchAccountMenuItem.addEventListener('click', () => {
  switchAccount();
});
signOutMenuItem.addEventListener('click', () => {
  closeAccountMenu();
  void signOut();
});
document.addEventListener('pointerdown', (event) => {
  if (accountPopover.hidden || accountMenu.contains(event.target)) return;
  closeAccountMenu();
});
accountMenu.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  closeAccountMenu({ restoreFocus: true });
});
telegramSettingsClose.addEventListener('click', () => {
  telegramSettingsDialog.close();
});
telegramSettingsDialog.addEventListener('click', (event) => {
  if (event.target === telegramSettingsDialog) telegramSettingsDialog.close();
});
telegramSettingsDialog.addEventListener('close', () => {
  telegramSettingsErrorMessage = '';
  telegramSettingsConnectUrl = null;
  telegramSettingsView = 'idle';
});
telegramConnect.addEventListener('click', () => void connectTelegram());
telegramCheckStatus.addEventListener('click', () => {
  void loadTelegramConnection({ preserveWaiting: true });
});
telegramDisconnect.addEventListener('click', () => void disconnectTelegram());
document.addEventListener('visibilitychange', () => {
  if (!shouldRefreshTelegramConnection({
    dialogOpen: telegramSettingsDialog.open,
    awaitingConnection: telegramSettingsView === 'waiting',
    visibilityState: document.visibilityState,
  })) return;

  void loadTelegramConnection({ preserveWaiting: true });
});
historyButton.addEventListener('click', () => {
  if (canUseConnectionSearch()) {
    if (isConnectionSearchOpen()) closeConnectionSearch();
    else openConnectionSearch();
    return;
  }

  if (magnetEditor) closeMagnetEditor({ restoreMotion: true });
  if (connectionEditor) closeConnectionEditor();
  openHistory();
});
anchorsButton.addEventListener('click', openAnchors);
function browseAllBoards(returnFocus) {
  openSpacesOverview({
    returnFocus,
    workspaceFilter: WorkspaceFilter.ALL,
  });
}
spacesButton.addEventListener('click', () => browseAllBoards(spacesButton));
boardCatalogButton.addEventListener('click', () => browseAllBoards(boardCatalogButton));
boardSpatialButton.addEventListener('click', () => navigateToSpace(SpaceId.SPATIAL));
boardSwitcher = createBoardSwitcher({
  trigger: boardContext,
  mount: document.querySelector('.board-context-wrap'),
  getSnapshot: () => ({
    boards: boards.length ? boards : [{
      id: activeSpaceId,
      title: getSpace(activeSpaceId)?.label || 'Board',
    }],
    workspaces,
    activeBoardId: activeSpaceId,
    recentIds: boards.length ? recentBoardIds : [activeSpaceId],
    canFavorite: Boolean(auth && boards.length),
    catalogMutationInFlight,
  }),
  onChoose: navigateToSpace,
  onToggleFavorite: toggleBoardFavorite,
});
boardSelectButton.addEventListener('click', () => {
  if (!hasBoardSelectionSession()) {
    openBoardSelection();
    return;
  }

  const nextTool = usesBoardSelectionTool()
    ? BoardSelectionTool.DEFAULT
    : BoardSelectionTool.SELECT;
  boardSelection = setBoardSelectionTool(boardSelection, nextTool);

  if (nextTool === BoardSelectionTool.DEFAULT && boardSelection.selectedIds.size === 0) {
    closeBoardSelection({ restoreFocus: true });
    return;
  }

  renderBoardSelectionUi();
  announce(
    nextTool === BoardSelectionTool.SELECT
      ? 'Select tool on.'
      : 'Select tool off. Selected cards are still available.',
  );
});
boardArrangeButton.addEventListener('click', () => void arrangeBoard());
boardActionView.addEventListener('click', () => {
  const view = boardActionViewHandler;
  hideBoardActionMessage();
  view?.();
});
boardActionUndo.addEventListener('click', () => {
  const undo = boardActionUndoHandler;
  if (!undo) return;
  boardActionUndoHandler = null;
  boardActionUndo.disabled = true;
  void undo();
});
spacesClose.addEventListener('click', () => {
  if (spacesOverviewPurpose === 'board-placement') cancelBoardPlacement();
  else closeSpacesOverview();
});
spacesOverview.addEventListener('click', (event) => {
  if (event.target !== spacesOverview) return;
  if (spacesOverviewPurpose === 'board-placement') cancelBoardPlacement();
  else closeSpacesOverview();
});
selectionPlace.addEventListener('click', toggleBoardPlacementMenu);
selectionCopy.addEventListener('click', () => {
  void copySelectedBoardThoughts();
});
boardPlacementAdd.addEventListener('click', () => {
  startBoardPlacement(BoardPlacementOperation.PLACE);
});
boardPlacementMove.addEventListener('click', () => {
  startBoardPlacement(BoardPlacementOperation.MOVE);
});
selectionCancel.addEventListener('click', () => {
  if (boardSelection) {
    clearBoardSelection();
  } else if (magnetEditor) {
    closeMagnetEditor({ restoreMotion: true });
    announce('Magnetic group changes canceled.');
  } else if (connectionEditor) {
    closeConnectionEditor();
    announce('Connection changes cancelled.');
  }
});
selectionDone.addEventListener('click', () => {
  if (boardSelection) closeBoardSelection({ restoreFocus: true });
  else if (magnetEditor) commitMagnetEditor();
  else if (connectionEditor) commitConnectionEditor();
});
document.addEventListener('pointerdown', (event) => {
  if (
    boardPlacementMenu.hidden
    || selectionPlace.contains(event.target)
    || boardPlacementMenu.contains(event.target)
  ) return;
  closeBoardPlacementMenu();
});
boardPlacementMenu.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  closeBoardPlacementMenu({ restoreFocus: true });
});
connectionSearchTrigger.addEventListener('click', () => {
  if (isConnectionSearchOpen()) closeConnectionSearch();
  else openConnectionSearch();
});
connectionSearchClose.addEventListener('click', () => closeConnectionSearch());
setupPanelRefreshButton(connectionSearchRefresh);
connectionSearchInput.addEventListener('input', () => {
  connectionSearchActiveIndex = 0;
  if (auth) {
    connectionSearchThoughtIds = [];
    connectionSearchNextCursor = null;
    connectionSearchHasMore = false;
    connectionSearchLoading = false;
    connectionSearchRequestId += 1;
    renderConnectionSearchResults();
    scheduleConnectionSearch();
    return;
  }
  renderConnectionSearchResults();
});
connectionSearchLoadMore.addEventListener('click', () => {
  void loadConnectionSearchPage();
});
connectionSearchInput.addEventListener('keydown', (event) => {
  const matches = getConnectionSearchMatches();

  if (event.key === 'ArrowDown' && matches.length) {
    event.preventDefault();
    event.stopPropagation();
    connectionSearchActiveIndex = Math.min(
      connectionSearchActiveIndex + 1,
      matches.length - 1,
    );
    renderConnectionSearchResults();
    return;
  }

  if (event.key === 'ArrowUp' && matches.length) {
    event.preventDefault();
    event.stopPropagation();
    connectionSearchActiveIndex = Math.max(
      connectionSearchActiveIndex - 1,
      0,
    );
    renderConnectionSearchResults();
    return;
  }

  if (event.key === 'Enter') {
    event.preventDefault();
    event.stopPropagation();
    toggleActiveConnectionSearchMatch();
    return;
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    closeConnectionSearch();
  }
});
setupPanelRefreshButton(historyRefresh);
composerRelationClear.addEventListener('click', clearComposerRelation);
historySearch.addEventListener('input', () => {
  if (auth) {
    resetHistoryResults();
    renderHistory();
    scheduleHistorySearch();
    return;
  }

  renderHistory();
});
historyPaginationRetry.addEventListener('click', () => {
  void loadHistoryPage();
});
boardViewport.addEventListener('pointerdown', beginCanvasPointerInteraction);
boardViewport.addEventListener('pointermove', (event) => {
  if (moveBoardSelectionGesture(event)) return;
  if (!moveCanvasPan(event)) moveDrag(event);
});
boardViewport.addEventListener('pointerup', (event) => {
  if (finishBoardSelectionGesture(event)) return;
  const wasPanning = Boolean(canvasPan);
  stopCanvasPan(event);
  if (!wasPanning) stopDrag(event);
});
boardViewport.addEventListener('pointercancel', (event) => {
  if (finishBoardSelectionGesture(event, { cancelled: true })) return;
  const wasPanning = Boolean(canvasPan);
  stopCanvasPan(event);
  if (!wasPanning) stopDrag(event, { cancelled: true });
});
boardViewport.addEventListener('contextmenu', (event) => {
  if (!isCanvasSpace(activeSpaceId) || isBoardSelectionInteractiveTarget(event)) return;
  event.preventDefault();
});
boardViewport.addEventListener('wheel', handleCanvasWheel, { passive: false });

function getCanvasViewportCenter() {
  const usable = getBoardUsableRect();
  return {
    x: (usable.left + usable.right) / 2,
    y: (usable.top + usable.bottom) / 2,
  };
}

canvasZoomIn.addEventListener('click', () => {
  const center = getCanvasViewportCenter();
  animateCanvasScale(canvasCamera.scale / 0.88, center.x, center.y);
});
canvasZoomOut.addEventListener('click', () => {
  const center = getCanvasViewportCenter();
  animateCanvasScale(canvasCamera.scale * 0.88, center.x, center.y);
});
canvasResetZoom.addEventListener('click', () => {
  const center = getCanvasViewportCenter();
  animateCanvasScale(MAX_CANVAS_SCALE, center.x, center.y);
});
window.addEventListener('resize', () => {
  scheduleChromeLayoutUpdate();
  knowledgeKindPicker.close();
  refreshBoardConnectionsPopover();
  if (isSpatialSpace(activeSpaceId)) {
    spatialView?.resize();
    return;
  }
  getActiveThoughts().forEach((thought) => {
    measureThought(thought);
    if (isCanvasSpace(activeSpaceId)) {
      applyCanvasPlacement(thought);
    } else if (isFlowSpace(activeSpaceId) && thought.pinned) {
      applyPinnedLayout(thought);
      constrainThought(thought);
    }
    renderThought(thought);
  });
  rebuildMagnetComponents();
  if (isFlowSpace(activeSpaceId)) refreshFlowGeometry();
  connectionRenderer.update();
  nextSpawnAt = 0;
  scheduleSave();
});
document.addEventListener('pointerdown', (event) => {
  if (
    viewMode !== 'spaces'
    || (event.target instanceof Element && event.target.closest('.space-board-actions'))
  ) return;
  closeBoardActionsMenus();
});
window.addEventListener('keydown', (event) => {
  if (event.isComposing || event.repeat) return;
  if (deleteBoardDialog.open) return;

  if (viewMode === 'spaces') {
    const openBoardMenu = spacesGrid.querySelector(
      '.space-board-actions-menu:not([hidden])',
    );
    if (event.key === 'Escape' && openBoardMenu) {
      event.preventDefault();
      openBoardMenu.previousElementSibling?.focus();
      closeBoardActionsMenus();
      return;
    }
    if (
      event.target instanceof HTMLElement
      && event.target.matches('.space-title-input')
    ) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      if (spacesOverviewPurpose === 'board-placement') cancelBoardPlacement();
      else closeSpacesOverview();
      return;
    }

    if (!event.key.startsWith('Arrow')) return;

    const tiles = [...spacesGrid.querySelectorAll('.space-tile-open:not(:disabled)')];
    const currentTile = tiles.find((tile) => tile === document.activeElement);
    if (!currentTile) return;

    const nextTile = findSpaceTileInDirection(tiles, currentTile, event.key);
    if (!nextTile) return;

    event.preventDefault();
    nextTile.focus();
    return;
  }

  const typing = event.target instanceof HTMLElement && event.target.matches(
    'input, textarea, [contenteditable="true"]',
  );

  if (usesBoardSelectionTool() && !typing && event.code === 'Space') {
    event.preventDefault();
    boardSpacePressed = true;
    return;
  }

  if (
    boardSelection
    && (event.ctrlKey || event.metaKey)
    && !event.shiftKey
    && !event.altKey
    && event.key.toLowerCase() === 'c'
    && !hasNativeCopyContext(event.target)
  ) {
    event.preventDefault();
    void copySelectedBoardThoughts();
    return;
  }

  if (boardSelection && !typing && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
    event.preventDefault();
    boardSelection = setBoardSelectionSessionIds(
      boardSelection,
      getBoardThoughts().map(({ id }) => id),
    );
    renderBoardSelectionUi();
    announce(`${boardSelection.selectedIds.size} cards selected.`);
    return;
  }

  if (boardSelection && !typing && event.key === 'Escape') {
    event.preventDefault();
    closeBoardSelection({ restoreFocus: true });
    return;
  }

  if (boardSelection && !typing && event.key === 'Enter') {
    event.preventDefault();
    closeBoardSelection({ restoreFocus: true });
    return;
  }

  if (connectionMapSession) return;

  if (isConnectionSearchOpen() && event.key === 'Escape') {
    event.preventDefault();
    closeConnectionSearch();
    return;
  }

  if (isConnectionSearchOpen() && event.key === 'Enter') {
    return;
  }

  if (
    canUseConnectionSearch()
    && !typing
    && (event.ctrlKey || event.metaKey)
    && event.key.toLocaleLowerCase() === 'k'
  ) {
    event.preventDefault();
    openConnectionSearch();
    return;
  }

  if (connectionEditor && event.key === 'Escape') {
    event.preventDefault();
    closeConnectionEditor();
    announce('Connection changes cancelled.');
    return;
  }

  if (connectionEditor && event.key === 'Enter') {
    event.preventDefault();
    commitConnectionEditor();
    return;
  }

  if (spatialLayoutMenu.hidden === false && event.key === 'Escape') {
    event.preventDefault();
    closeSpatialLayoutMenu();
    spatialLayoutButton.focus({ preventScroll: true });
    return;
  }

  if (isSpatialSpace(activeSpaceId) && !typing && !thoughtFocusDialog.open) {
    if (event.key === 'Escape' && spatialOrbitActive) {
      event.preventDefault();
      spatialView?.setOrbit(false);
      return;
    }
    if (event.key === 'Escape' && selectedThoughtId) {
      event.preventDefault();
      clearThoughtSelection();
      return;
    }
    if (event.key.toLowerCase() === 'f' && canFocusSelectedSpatialThought()) {
      event.preventDefault();
      focusSelectedSpatialThought();
      return;
    }
    if (event.key === '0') {
      event.preventDefault();
      spatialView?.fitAll();
      return;
    }
  }

  if (!magnetEditor) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeMagnetEditor({ restoreMotion: true });
    announce('Magnetic group changes canceled.');
    return;
  }

  if (event.key === 'Enter') {
    event.preventDefault();
    commitMagnetEditor();
  }
});
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') boardSpacePressed = false;
});
window.addEventListener('blur', () => {
  boardSpacePressed = false;
});
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('#spatial-layout-picker')) closeSpatialLayoutMenu();
  if (!event.target.closest(
    '.thought-card, .spatial-toolbar, .spatial-orientation, .thought-inspector-stack, .thought-focus-dialog, .connection-map-dialog, .selection-toolbar, .connection-search-panel',
  )) {
    clearThoughtSelection();
  }
  if (event.pointerType !== 'touch' || event.target.closest('.thought-card')) return;
  const focusedThought = document.activeElement?.closest?.('.thought-card');
  focusedThought?.blur();
});
window.addEventListener('beforeunload', () => {
  finishBoardArrangeAnimation();
  if (magnetEditor) {
    const editor = magnetEditor;
    thoughts.forEach((thought) => {
      const motion = editor.motion.get(thought.id);
      if (motion) Object.assign(thought, motion);
    });
  }
  saveThoughts();
});

appearancePicker.addEventListener('click', (event) => {
  const option = event.target.closest('[data-theme-value]');
  if (!option || !appearancePicker.contains(option)) return;
  setThemeMode(option.dataset.themeValue);
});

systemThemeQuery.addEventListener('change', () => {
  if (themeMode === ThemeMode.SYSTEM) applyTheme();
});

renderSpatialLayoutPicker();
applyTheme();
renderCanvasCamera();
void loadBoardGeometry();
updateAccountControl();
void initializeApplication();
window.addEventListener('online', () => {
  renderBoardArrangeControl();
  if (!auth) return;
  if (!serverStateReady) {
    void restoreAuthenticatedThoughts();
    return;
  }
  if (syncPending) {
    void syncGuestThoughts().then(() => {
      if (isCloudMode()) void flushOutbox();
    });
  } else {
    void flushOutbox();
  }
});
window.addEventListener('offline', renderBoardArrangeControl);
