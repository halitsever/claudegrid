import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import Landing from "./components/Landing.vue";
import Faq from "./components/Faq.vue";
import TmuxPractice from "./components/TmuxPractice.vue";
import TeamBuilder from "./components/TeamBuilder.vue";
import SessionPicker from "./components/SessionPicker.vue";
import WorktreeCleaner from "./components/WorktreeCleaner.vue";
import WorktreeStart from "./components/WorktreeStart.vue";
import DetachKeys from "./components/DetachKeys.vue";
import ThemeConverter from "./components/ThemeConverter.vue";
import GhosttyTerm from "./components/GhosttyTerm.vue";
import GitUndo from "./components/GitUndo.vue";
import GitSquash from "./components/GitSquash.vue";
import GitTag from "./components/GitTag.vue";
import GitBranchDelete from "./components/GitBranchDelete.vue";
import GitCheckoutFile from "./components/GitCheckoutFile.vue";
import GitRevert from "./components/GitRevert.vue";
import Caffeinate from "./components/Caffeinate.vue";
import TmuxScreen from "./components/TmuxScreen.vue";
import WorktreeAdd from "./components/WorktreeAdd.vue";
import WorktreeError from "./components/WorktreeError.vue";
import TmuxWheel from "./components/TmuxWheel.vue";
import Xattr from "./components/Xattr.vue";
import XattrRead from "./components/XattrRead.vue";
import "./style.css";
import "./landing.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("Landing", Landing);
    app.component("Faq", Faq);
    app.component("TmuxPractice", TmuxPractice);
    app.component("TeamBuilder", TeamBuilder);
    app.component("SessionPicker", SessionPicker);
    app.component("WorktreeCleaner", WorktreeCleaner);
    app.component("WorktreeStart", WorktreeStart);
    app.component("DetachKeys", DetachKeys);
    app.component("ThemeConverter", ThemeConverter);
    app.component("GhosttyTerm", GhosttyTerm);
    app.component("GitUndo", GitUndo);
    app.component("GitSquash", GitSquash);
    app.component("GitTag", GitTag);
    app.component("GitBranchDelete", GitBranchDelete);
    app.component("GitCheckoutFile", GitCheckoutFile);
    app.component("GitRevert", GitRevert);
    app.component("Caffeinate", Caffeinate);
    app.component("TmuxScreen", TmuxScreen);
    app.component("WorktreeAdd", WorktreeAdd);
    app.component("WorktreeError", WorktreeError);
    app.component("TmuxWheel", TmuxWheel);
    app.component("Xattr", Xattr);
    app.component("XattrRead", XattrRead);
  },
} satisfies Theme;
