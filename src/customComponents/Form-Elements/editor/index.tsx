import { forwardRef, useImperativeHandle, useEffect, useState } from "react";
import { ContentBlock, ContentState, convertFromHTML, convertFromRaw, convertToRaw, EditorState } from "draft-js";
import draftToHtml from "draftjs-to-html";
import ReactEditor from "src/@core/components/react-draft-wysiwyg";
import { EditorWrapper } from "../styles/editor";

const Editor = forwardRef((props: { getHtmlData?: any, data?: any, called?: boolean }, ref) => {
    const [editorState, setEditorState] = useState(EditorState.createEmpty());

    useEffect(() => {
        if (props.getHtmlData && props.data) {
            props.getHtmlData(draftToHtml(convertToRaw(editorState.getCurrentContent())));
        }
    }, [editorState]);

    useEffect(() => {
        if (props.data !== "<p></p>") {
            const blocksFromHTML = convertFromHTML(props.data);
            const content = ContentState.createFromBlockArray(
                blocksFromHTML.contentBlocks,
                blocksFromHTML.entityMap
            );
            const state = EditorState.createWithContent(content);
            setEditorState(state);
        }
    }, [props.data]);

    const clearEditor = () => {
        setEditorState(EditorState.createEmpty());
    };

    useImperativeHandle(ref, () => ({
        clearEditor,
    }));

    return (
        <div>
            <EditorWrapper>
                <ReactEditor
                    editorState={editorState}
                    onEditorStateChange={(e) => {
                        setEditorState(e);
                    }}
                    wrapperClassName="demo-wrapper"
                    editorClassName="demo-editor"
                />
            </EditorWrapper>
        </div>
    );
});

export default Editor;
