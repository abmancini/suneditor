import { PluginModal } from '../../interfaces';
import { Modal, Controller } from '../../modules/contract';
import { dom, numbers } from '../../helper';

/**
 * @typedef {Object} LinkOptions
 * @property {string} [uploadUrl] - The URL endpoint for file uploads.
 * @property {Object<string, string>} [uploadHeaders] - Additional headers for file upload requests.
 * @property {number} [uploadSizeLimit] - The total file upload size limit in bytes.
 * @property {number} [uploadSingleSizeLimit] - The single file upload size limit in bytes.
 * @property {string} [acceptedFormats] - Accepted file formats for link uploads.
 */

/**
 * @typedef {Omit<LinkOptions & import('../../modules/ui/ModalAnchorEditor').ModalAnchorEditorParams, ''>} LinkPluginOptions
 */

/**
 * @class
 * @description Link plugin.
 * - This plugin provides link insertion and editing functionality within the editor.
 * - It also supports file uploads if an upload URL is provided.
 */
class KLabel extends PluginModal {
	static key = 'klabel';
	static className = 'klabel';

	#larghezzaElementTarget;
	#larghezzaSelectTarget;
	#altezzaElementTarget;

	/**
	 * @constructor
	 * @param {SunEditor.Core} editor - The root editor instance
	 * @param {LinkPluginOptions} pluginOptions
	 */
	constructor(editor, pluginOptions) {
		// plugin bisic properties
		super(editor);
		this.title = this.lang.link;
		this.icon = 'klabel';

		// define plugin options
		pluginOptions.textToDisplay = true;
		pluginOptions.title = true;

		// create HTML
		const modalEl = CreateHTML_modal(editor);
		const controllerEl = CreateHTML_controller(editor);

		// members
		this.target = null;
		this.isUpdateState = false;
		this.pluginOptions = {
			...pluginOptions,
			//uploadUrl,
			uploadHeaders: pluginOptions.uploadHeaders || null,
			uploadSizeLimit: numbers.get(pluginOptions.uploadSizeLimit, 0),
			//uploadSingleSizeLimit: numbers.get(pluginOptions.uploadSingleSizeLimit, 0),
			acceptedFormats: typeof pluginOptions.acceptedFormats === 'string' ? pluginOptions.acceptedFormats.trim() : null,
			//enableFileUpload: !!uploadUrl,
		};

		// modules
		this.modal = new Modal(this, modalEl);
		this.controller = new Controller(this, controllerEl, { position: 'bottom', disabled: false });
		this.#larghezzaElementTarget = /** @type {HTMLInputElement} */this.modal.form.querySelector('#larghezza');
		this.#larghezzaSelectTarget =  /** @type {HTMLSelectElement} */this.modal.form.querySelector('#perc-select-larg');
		this.#altezzaElementTarget = /** @type {HTMLInputElement} */this.modal.form.querySelector('#altezza');
	}

	/**
	 * @hook Editor.EventManager
	 * @type {SunEditor.Hook.Event.Active}
	 */
	active(element) {
		if (dom.check.isElement(element) && element.classList.contains('sun-rect')) {
			dom.utils.addClass(element, 'on');
			this.controller.open(element, null, { isWWTarget: false, initMethod: null, addOffset: null });
			this.target = element;
			return true;
		}
		this.controller.close();
		return false;
	}

	/**
	 * @override
	 * @type {PluginModal['open']}
	 */
	open() {
		this.modal.open();
	}

	/**
	 * @hook Modules.Modal
	 * @type {SunEditor.Hook.Modal.On}
	 */
	modalOn(isUpdate) {
		this.isUpdateState = isUpdate;
//		this.anchor.on(isUpdate);
		//==> Pulisce il pannello quando stiamo inserendo un nuovo rettangolo
		if(this.#larghezzaElementTarget !=null) {
			// @ts-ignore
			const w = this.#larghezzaElementTarget.value;
			if(this.controller ==null || this.controller.currentTarget ==null ) {
				// @ts-ignore
				this.#larghezzaElementTarget.value = '';
			}
		}
		if(this.#altezzaElementTarget !=null) {
			// @ts-ignore
			const h = this.#altezzaElementTarget.value;
			if(this.controller ==null || this.controller.currentTarget ==null ) {
				// @ts-ignore
				this.#altezzaElementTarget.value = '';
			}
		}
		if(this.controller !=null && this.controller.currentTarget !=null ) {
			const textNode = this.controller.currentTarget.childNodes[0];
			const currentTarget = this.controller.currentTarget;
			if(this.controller.currentTarget.parentNode !=null) {
				const parentNode = /** @type {HTMLElement} */this.controller.currentTarget.parentNode;
				// @ts-ignore
				if(parentNode.offsetWidth != null) {
					// @ts-ignore
					this.#larghezzaElementTarget.value = parentNode.offsetWidth;
				}
				// @ts-ignore
				if(parentNode.offsetHeight != null) {
					// @ts-ignore
					this.#altezzaElementTarget.value = parentNode.offsetHeight;
				}
			}
		}
	}

	create(notText) {
		const FigureEl = dom.utils.createElement('FIGURE', { class: 'se-flex-component se-input-component' });

		const oA = /** @type {HTMLDivElement} */ (dom.utils.createElement('div'));

		//const vv= dom.utils.createElement(selectedFormats[0].nodeName, null, testB);
		if(null != oA.parentNode) {
			oA.parentNode.insertBefore(FigureEl, oA);
		}
		FigureEl.appendChild(oA);


		// @ts-ignore
		const w = this.#larghezzaElementTarget.value;
		if (null == w || w <= 0) {
			return null;
		}
		// @ts-ignore
		const h = this.#altezzaElementTarget.value;
		if (null == h || h <= 0) {
			return null;
		}
		// @ts-ignore
		const selectVal = this.#larghezzaSelectTarget.value;
		if ('perc' == selectVal) {
			FigureEl.style.width = w+'%';
		} else {
			FigureEl.style.width = w+'px';
		}
		FigureEl.style.height = h+'px';
		oA.style.lineHeight = h+'px';
		// oA.style.textAlign = 'center';
		FigureEl.style.backgroundColor = '#f0f0f0';
		// oA.style.border = '1px solid lightgray';
		oA.classList.add('sun-rect');
		oA.classList.add('sun-myrect');
		//oA.classList.add('sun-editor-editable');
		oA.innerHTML = 'ETICHETTA';

		return FigureEl;
	}
	/**
	 * @hook Modules.Modal
	 * @type {SunEditor.Hook.Modal.Action}
	 */
	async modalAction() {
		const testB = this.create(true);
		if (testB === null) return false;
		if (!this.isUpdateState) {
			const selectedFormats = this.format.getLines(); //In che sezione ci troviamo
			if (selectedFormats.length > 1) {
				if (!this.html.insertNode(dom.utils.createElement(selectedFormats[0].nodeName, null, testB), { afterNode: null, skipCharCount: false }))
					return true;
			} else {
				if (!this.html.insertNode(testB, { afterNode: null, skipCharCount: false })) return true;
			}
			this.selection.setRange(testB.childNodes[0], 0, testB.childNodes[0], testB.textContent.length);
		} else {
			// set range
			const textNode = this.controller.currentTarget.childNodes[0];
			const currentTarget = this.controller.currentTarget;
			const parentN=this.controller.currentTarget.parentNode;
			if(parentN) {
				// @ts-ignore
				const w = this.#larghezzaElementTarget.value;
				if (null == w || w <= 0) {
					//console.log('vuoto W '+w);
					return null;
				}
				// @ts-ignore
				const h = this.#altezzaElementTarget.value;
				if (null == h || h <= 0) {
					//console.log('vuoto H '+h);
					return null;
				}
				// @ts-ignore
				const selectVal = this.#larghezzaSelectTarget.value;
				if ('perc' == selectVal) {
					// @ts-ignore
					parentN.style.width = w+'%';
				} else {
					// @ts-ignore
					parentN.style.width = w+'px';
				}
				//currentTarget.style.width = w+'px';
				// @ts-ignore
				parentN.style.height = h+'px';
				// @ts-ignore
				currentTarget.style.lineHeight = h+'px';
				this.selection.setRange(textNode, 0, textNode, textNode.textContent.length);
			}
		}

		this.history.push(false);
		return true;
	}

	/**
	 * @hook Modules.Modal
	 * @type {SunEditor.Hook.Modal.Init}
	 */
	modalInit() {
		this.controller.close();
		this.init();
	}

	init() {
	}

	/**
	 * @hook Modules.Controller
	 * @type {SunEditor.Hook.Controller.Action}
	 */
	controllerAction(target) {
		const command = target.getAttribute('data-command');
		if (/update/.test(command)) {
			this.modal.open();
		} else {
			/** delete */
			dom.utils.removeItem(this.controller.currentTarget.parentNode);
			this.controller.close();
			this.controller.currentTarget = null;
			this.editor.focus();
			this.history.push(false);
		}
	}

	/**
	 * @hook Modules.Controller
	 * @type {SunEditor.Hook.Controller.Close}
	 */
	controllerClose() {
		dom.utils.removeClass(this.controller.currentTarget, 'on');
	}
}

function CreateHTML_modal({ lang, icons }) {
	const html = /*html*/ `
	<form>
		<div class="se-modal-header">
			<button type="button" data-command="close" class="se-btn se-close-btn" title="${lang.close}" aria-label="${lang.close}">
				${icons.cancel}
			</button>
			<span class="se-modal-title">Rettangolo Etichetta</span>
		</div>
		<div class="se-modal-body">
			<div class="se-modal-form">
				<div style="width: 100%; ">
					<div>
						<label style=" padding-bottom: 5px; padding-top: 5px;">Larghezza: </label>
					</div>
					<div>
						<input id="larghezza" type="number" style="width: 80%; display: inline-block;" class="se-input-form _se_display_text " type="text" />
					
						<select name="select-larg" id="perc-select-larg" style="width: 15%; height: 32px; display: inline-block;">
						  	<option class="se-select-item" value="px">PX</option>
							<option class="se-select-item" value="perc">%</option>
						</select>
					</div>
					
					<div>					
						<label style=" padding-bottom: 5px; padding-top: 5px;">Altezza: </label>
					</div>
					<div>
						<input id="altezza" type="number" style="width: 80%; display: inline-block;" class="se-input-form _se_display_text" type="text"  />
					
						<select name="select-alt" id="perc-select-alt" style="width: 15%; height: 32px; display: inline-block;">
<!--						  <option class="se-select-item" value="perc">%</option>-->
						  	<option class="se-select-item" value="px">PX</option>
						</select>
					</div>					
				</div>
			</div>
		</div>
		<div class="se-modal-footer">
			<button type="submit" class="se-btn-primary" title="${lang.submitButton}" 
			aria-label="${lang.submitButton}">
				<span>${lang.submitButton}</span>
			</button>
		</div>
	</form>`;

	return dom.utils.createElement('DIV', { class: 'se-modal-content' }, html);
}

function CreateHTML_controller({ lang, icons }) {
	const html = /*html*/ `
	<div class="se-arrow se-arrow-up"></div>
	<div class="link-content">
		<div class="se-btn-group">
			<button type="button" data-command="update" tabindex="-1" class="se-btn se-tooltip">
				${icons.edit}
				<span class="se-tooltip-inner">
					<span class="se-tooltip-text">${lang.edit}</span>
				</span>
			</button>
			<button type="button" data-command="delete" tabindex="-1" class="se-btn se-tooltip">
				${icons.delete}
				<span class="se-tooltip-inner">
					<span class="se-tooltip-text">${lang.remove}</span>
				</span>
			</button>
		</div>
	</div>`;

	return dom.utils.createElement('DIV', { class: 'se-controller se-controller-link' }, html);
}

export default KLabel;
